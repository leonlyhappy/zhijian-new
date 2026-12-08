const dayMs = 86400000;
const cutoff = '2026-12-06';
const dayAt = (date, offset) => new Date(Date.parse(date) + offset * dayMs).toISOString().slice(0, 10);

export const acquisitionPeriods = [7, 14, 30];
export const acquisitionChannels = [
  { id: 'ai', name: 'AI 平台', color: 'var(--publication-chart-blue)' },
  { id: 'social', name: '社媒平台', color: 'var(--publication-chart-purple)' },
  { id: 'search', name: '搜索引擎', color: 'var(--publication-chart-green)' },
  { id: 'unknown', name: '来源未知', color: 'var(--publication-chart-coral)' },
];

const processLabels = {
  ai: ['品牌提及次数', '可追踪引流'],
  social: ['阅读 / 播放量', '互动量', '私信咨询量'],
  search: ['搜索结果曝光量', '搜索结果点击量'],
  unknown: [],
};
const entries = [
  { channel: 'social', id: 'xiaohongshu', name: '小红书', current: [64, 40], prior: [54, 32], color: 'var(--publication-chart-purple)',
    process: [23800, 1246, 51], sources: [['私信咨询', '办公室布局改造笔记'], ['平台表单', '办公空间案例合集']] },
  { channel: 'social', id: 'douyin', name: '抖音', current: [28, 16], prior: [23, 13], color: 'var(--publication-chart-cyan)',
    process: [18640, 810, 22], sources: [['平台表单', '开放式办公室改造短视频'], ['私信咨询', '办公室改造预算直播']] },
  { channel: 'social', id: 'wechat-video', name: '微信视频号', current: [16, 10], prior: [13, 7], color: 'var(--publication-chart-coral)',
    process: [9200, 362, 14], sources: [['私信咨询', '写字楼装修案例视频'], ['平台表单', '办公场景设计直播']] },
  { channel: 'ai', id: 'doubao', name: '豆包', current: [42, 30], prior: [35, 26], color: 'var(--publication-chart-blue)',
    process: [1740, 150], sources: [['官网表单', '办公空间设计怎么选？'], ['官网表单', '办公室装修预算如何分配？']] },
  { channel: 'ai', id: 'deepseek', name: 'DeepSeek', current: [30, 18], prior: [25, 14], color: 'var(--publication-chart-cyan)',
    process: [1380, 108], sources: [['官网表单', '办公室装修公司怎么选？'], ['官网表单', '会议室设计有哪些方案？']] },
  { channel: 'search', id: 'baidu', name: '百度', current: [31, 17], prior: [29, 14], color: 'var(--publication-chart-green)',
    process: [12400, 276], sources: [['官网表单', '写字楼装修案例'], ['官网表单', '办公室装修公司']] },
  { channel: 'search', id: '360-search', name: '360搜索', current: [17, 9], prior: [19, 11], color: 'var(--publication-chart-cyan)',
    process: [7260, 142], sources: [['官网表单', '办公空间设计服务'], ['官网表单', '会议室空间改造']] },
  { channel: 'unknown', id: 'unknown', name: '来源未知', current: [12, 4], prior: [12, 3], color: 'var(--publication-chart-coral)',
    process: [], sources: [['官网表单', '']] },
];

export const acquisitionPlatforms = entries.filter(({ channel }) => channel !== 'unknown');

const dailyWeights = [6, 8, 5, 7, 9, 6, 10, 12, 7, 5, 9, 6, 7, 11, 13, 9, 6, 5, 10, 12, 9, 7, 6, 5, 7, 9, 6, 11, 8, 7];

function samplesForWindow(end, period) {
  return entries.flatMap((entry, seed) => {
    const [total, valid] = entry[period];
    let weight = 0;
    const boundaries = dailyWeights.map((base, index) => {
      weight += base + (index * 7 + seed * 3) % 5;
      return weight;
    });
    return Array.from({ length: total }, (_, index) => {
      const slot = boundaries.findIndex(limit => limit > (index + (seed + 1) / 10) * weight / total);
      const day = dayAt(end, slot - 29);
      const confirmed = Math.floor((index + 1) * valid / total) > Math.floor(index * valid / total);
      const [entrance, content] = entry.sources[index % entry.sources.length];
      const hour = String(9 + (index + seed * 2) % 10).padStart(2, '0');
      const minute = String((index * 7 + seed * 13) % 60).padStart(2, '0');
      return { id: `${period}-${entry.id}-${index + 1}`, day, time: `${hour}:${minute}`, channel: entry.channel,
        platform: entry.id, platformName: entry.name, entrance, content, confirmed,
        status: confirmed ? '已确认有效' : ['待跟进', '跟进中', '无效'][(index + seed) % 3] };
    });
  });
}

const samples = [...samplesForWindow(cutoff, 'current'), ...samplesForWindow(dayAt(cutoff, -30), 'prior')]
  .sort((a, b) => `${b.day} ${b.time}`.localeCompare(`${a.day} ${a.time}`));

export function acquisitionWindow(days) {
  return { start: dayAt(cutoff, 1 - days), end: cutoff,
    previousStart: dayAt(cutoff, 1 - days * 2), previousEnd: dayAt(cutoff, -days) };
}

function summarize(leads) {
  const total = leads.length;
  const valid = leads.filter(lead => lead.confirmed).length;
  return { total, valid, rate: total ? valid / total : null };
}

export function acquisitionReport(days, channel, platform) {
  const window = acquisitionWindow(days);
  const inScope = lead => (!channel || lead.channel === channel) && (!platform || lead.platform === platform);
  const inPeriod = samples.filter(lead => lead.day >= window.start);
  const leads = inPeriod.filter(inScope);
  const prior = samples.filter(lead => lead.day >= window.previousStart && lead.day <= window.previousEnd && inScope(lead));
  const channels = acquisitionChannels.map(item => ({ ...item,
    ...summarize(inPeriod.filter(lead => lead.channel === item.id)), all: inPeriod.length }));
  const platforms = acquisitionPlatforms.filter(item => !channel || item.channel === channel).map(item => ({ ...item,
    ...summarize(inPeriod.filter(lead => lead.platform === item.id)),
    metrics: processLabels[item.channel].map((label, index) => [label, Math.round(item.process[index] * days / 30)]),
  }));
  const series = channel && channel !== 'unknown'
    ? platforms.filter(item => !platform || item.id === platform)
    : channels.filter(item => !channel || item.id === channel);
  const daily = Array.from({ length: days }, (_, index) => ({ date: dayAt(window.start, index), total: 0, valid: 0,
    ...Object.fromEntries(series.map(item => [item.id, 0])) }));
  const dailyByDate = new Map(daily.map(day => [day.date, day]));
  for (const lead of leads) {
    const key = channel && channel !== 'unknown' ? lead.platform : lead.channel;
    const day = dailyByDate.get(lead.day);
    day[key]++;
    day.total++;
    if (lead.confirmed) day.valid++;
  }
  return { window, current: summarize(leads), prior: summarize(prior), channels, platforms, series, daily, leads };
}
