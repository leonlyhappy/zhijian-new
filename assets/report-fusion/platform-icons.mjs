/* Brand icons from the published reports. Keep the raw platform label for filters. */
const brands = [
  ['doubao.png', ['豆包', 'Doubao']],
  ['deepseek.png', ['DeepSeek', '深度求索']],
  ['qwen.png', ['千问', '通义千问', 'Qwen', 'Qianwen', 'Tongyi']],
  ['wenxin.ico', ['文心一言', '文小言', '文心', 'Wenxin', 'Yiyan', 'Ernie']],
  ['zhipu.png', ['智谱', '智谱清言', 'Zhipu', 'ChatGLM']],
  ['yuanbao.png', ['元宝', '腾讯元宝', 'Yuanbao']],
  ['kimi.ico', ['Kimi', '月之暗面']],
  ['quark.png', ['夸克', '夸克AI', 'Quark']],
  ['nami.svg', ['纳米', '纳米AI', 'Nami']],
  ['wechat.png', ['微信AI', '微信', 'WeChat']],
  ['douyin.png', ['抖音AI', '抖音', 'Douyin']],
  ['xiaohongshu.png', ['小红书', 'Xiaohongshu', 'RedNote']],
  ['wechat-channels.png', ['微信视频号', '视频号', 'WeChat Channels']],
  ['baidu.svg', ['百度', '百度搜索', 'Baidu']],
  ['360-search.png', ['360搜索', '360 Search']],
];

function platformKey(name) {
  return name.normalize('NFKC').trim().toLowerCase().replace(/[\s_-]+/g, '');
}

const icons = new Map(brands.flatMap(([file, names]) => names.map(name => [
  platformKey(name), new URL('./platforms/' + file, import.meta.url).href,
])));

export function weeklyPlatformIcon(name) {
  return icons.get(platformKey(name));
}
