const express = require('express');
const fetch = require('node-fetch');
const cheerio = require('cheerio');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

// 图片存储根目录
const IMAGES_ROOT = path.join(__dirname, 'images');
if (!fs.existsSync(IMAGES_ROOT)) fs.mkdirSync(IMAGES_ROOT, { recursive: true });

// 静态服务：前端通过 http://localhost:3001/images/... 访问本地图片
app.use('/images', express.static(IMAGES_ROOT));

/**
 * 将文章标题转为安全的文件夹名
 * 去除特殊字符，保留中英文、数字、空格、破折号
 */
function safeFilename(str) {
  return str
    .replace(/[\\/:*?"<>|]/g, '') // Windows 非法字符
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60); // 限制长度
}

/**
 * 下载单张图片，返回本地路径；失败返回 null
 */
async function downloadImage(imgUrl, destDir, index) {
  // 修复 HTML 实体
  const cleanUrl = imgUrl.replace(/&amp;/g, '&');

  try {
    const resp = await fetch(cleanUrl, {
      headers: {
        'User-Agent': UA,
        'Referer': 'https://mp.weixin.qq.com/',
      },
      timeout: 10000,
    });

    if (!resp.ok) return null;

    // 推断扩展名
    const contentType = resp.headers.get('content-type') || '';
    let ext = '.jpg';
    if (contentType.includes('png')) ext = '.png';
    else if (contentType.includes('gif')) ext = '.gif';
    else if (contentType.includes('webp')) ext = '.webp';
    else {
      // 从 URL 推断
      const urlExt = cleanUrl.match(/\.(png|jpg|jpeg|gif|webp)/i);
      if (urlExt) ext = '.' + urlExt[1].toLowerCase().replace('jpeg', 'jpg');
    }

    const filename = `img_${String(index + 1).padStart(2, '0')}${ext}`;
    const destPath = path.join(destDir, filename);

    const buffer = await resp.buffer();
    fs.writeFileSync(destPath, buffer);

    return filename;
  } catch (e) {
    console.error(`[downloadImage] 下载失败 ${cleanUrl.slice(0, 80)}: ${e.message}`);
    return null;
  }
}

/**
 * 从 HTML 中提取微信公众号文章信息，并下载图片到本地文件夹
 */
async function parseWechatArticle(html, url) {
  const $ = cheerio.load(html);

  // 标题
  const title =
    $('meta[property="og:title"]').attr('content') ||
    $('title').text().replace(/ - 微信.*$/, '').trim() ||
    '';

  // 作者 / 公众号名
  const author =
    $('#js_name').text().trim() ||
    $('meta[name="author"]').attr('content') ||
    '';

  // 封面图（og:image）
  const coverImage =
    $('meta[property="og:image"]').attr('content') || '';

  // 摘要
  const ogDesc = $('meta[property="og:description"]').attr('content') || '';

  // 发布时间
  const pubTimeRaw = html.match(/var ct\s*=\s*"(\d+)"/);
  let publishTime = '';
  if (pubTimeRaw) {
    publishTime = new Date(parseInt(pubTimeRaw[1]) * 1000).toLocaleString('zh-CN');
  }

  // ── 图片下载目录：images/YYYY-MM-DD_文章标题 ──────────────────────────────
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const folderName = `${dateStr}_${safeFilename(title || 'untitled')}`;
  const articleImgDir = path.join(IMAGES_ROOT, folderName);
  if (!fs.existsSync(articleImgDir)) fs.mkdirSync(articleImgDir, { recursive: true });

  // ── 提取正文，将 data-src 替换为 src，并并发下载 ─────────────────────────
  const $content = $('#js_content');

  // 收集所有需要下载的图片（data-src 优先）
  const imgElements = [];
  $content.find('img').each((i, el) => {
    const dataSrc = $(el).attr('data-src') || $(el).attr('data-croporisrc') || '';
    const src = $(el).attr('src') || '';
    const imgUrl = dataSrc || src;
    if (imgUrl && imgUrl.includes('mmbiz.qpic.cn')) {
      imgElements.push({ el, imgUrl, index: imgElements.length });
    }
  });

  console.log(`[parseWechatArticle] 发现 ${imgElements.length} 张图片，开始下载到 ${folderName}`);

  // 并发下载（最多同时 4 个）
  const BATCH = 4;
  const localFilenames = new Array(imgElements.length).fill(null);
  for (let i = 0; i < imgElements.length; i += BATCH) {
    const batch = imgElements.slice(i, i + BATCH);
    const results = await Promise.all(
      batch.map(({ imgUrl, index }) => downloadImage(imgUrl, articleImgDir, index))
    );
    results.forEach((filename, j) => {
      localFilenames[i + j] = filename;
    });
  }

  // 将 img src 替换为本地路径（相对于 /images/ 静态路由）
  imgElements.forEach(({ el }, i) => {
    const filename = localFilenames[i];
    if (filename) {
      $(el).attr('src', `/images/${folderName}/${filename}`);
    } else {
      // 下载失败，用原始 data-src 保底
      const fallback = $(el).attr('data-src') || '';
      if (fallback) $(el).attr('src', fallback.replace(/&amp;/g, '&'));
    }
    // 清理 data-src 等懒加载属性，避免浏览器重新触发加载
    $(el).removeAttr('data-src').removeAttr('data-croporisrc').removeAttr('data-imgfileid');
  });

  // ── 提取正文 HTML（保留图片+标题结构）───────────────────────────────────────
  // 移除脚本和样式
  $content.find('script, style, noscript').remove();

  // 保留的 HTML（包含 img、p、h1-h6、section 等）
  const contentHtml = $content.html() || '';

  // 同时提取纯文本（用于摘要）
  const paragraphs = [];
  $content.find('p, h1, h2, h3, h4, section').each((_, el) => {
    const text = $(el).text().replace(/\s+/g, ' ').trim();
    if (text.length > 0) paragraphs.push(text);
  });
  const deduped = [];
  for (const p of paragraphs) {
    if (deduped.length === 0 || deduped[deduped.length - 1] !== p) deduped.push(p);
  }
  const plainText = deduped.join('\n\n');

  // 摘要
  const summary = ogDesc || plainText.replace(/\n+/g, ' ').slice(0, 120) + (plainText.length > 120 ? '...' : '');

  // 下载成功数
  const downloadedCount = localFilenames.filter(Boolean).length;
  console.log(`[parseWechatArticle] 图片下载完成：${downloadedCount}/${imgElements.length} 成功，保存至 images/${folderName}/`);

  // 自动标签
  const tags = [];
  const tagKeywords = {
    'AI': ['AI', '人工智能', 'ChatGPT', 'LLM', '大模型', 'GPT', 'Claude'],
    '开源': ['开源', 'GitHub', 'open source'],
    '科技': ['科技', '技术', '前端', '后端', '编程', '代码', '开发'],
    '产品': ['产品', '设计', 'UX', 'UI'],
    '创业': ['创业', '融资', '商业', '增长'],
  };
  for (const [tag, keywords] of Object.entries(tagKeywords)) {
    if (keywords.some(k => title.includes(k) || plainText.slice(0, 500).includes(k))) {
      tags.push(tag);
    }
  }

  return {
    title: title.trim(),
    author: author.trim(),
    content: contentHtml.trim(),        // HTML 格式（含 <img> 标签，src 已替换为本地路径）
    summary: summary.trim(),
    coverImage,
    publishTime,
    tags: tags.slice(0, 3),
    url,
    imageFolder: `images/${folderName}`,
    imageCount: imgElements.length,
    imageDownloaded: downloadedCount,
  };
}

// API: 提取文章
app.get('/api/extract', async (req, res) => {
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({ error: '缺少 url 参数' });
  }

  const isWechat = url.includes('mp.weixin.qq.com') || url.includes('weixin.qq.com');
  if (!isWechat) {
    return res.status(400).json({ error: '目前仅支持微信公众号文章链接（mp.weixin.qq.com）' });
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': UA,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache',
        'Referer': 'https://mp.weixin.qq.com/',
      },
      timeout: 15000,
    });

    if (!response.ok) {
      return res.status(502).json({ error: `抓取失败，状态码: ${response.status}` });
    }

    const html = await response.text();

    if (html.length < 1000) {
      return res.status(502).json({ error: '获取到的内容过短，可能被拦截' });
    }

    const article = await parseWechatArticle(html, url);

    if (!article.title) {
      return res.status(422).json({ error: '无法提取文章标题，请确认链接是否有效' });
    }

    res.json({ success: true, article });
  } catch (err) {
    console.error('Extract error:', err.message);
    res.status(500).json({ error: `提取失败: ${err.message}` });
  }
});

// 健康检查
app.get('/api/health', (_, res) => res.json({ ok: true }));

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`[WeChat Buddy Server] running on http://localhost:${PORT}`);
  console.log(`[WeChat Buddy Server] 图片将保存至 ${IMAGES_ROOT}`);
});
