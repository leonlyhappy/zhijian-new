import { React } from './report-fusion/release.mjs?v=20261208-report-home';
import { websiteDomain } from './report-fusion/website-growth-data.mjs?v=20261207-1';

const company = {
  name: '云启办公空间（演示）', contact: '400-000-0000', email: 'hello@yunqi-office.example',
  industry: '企业办公服务', address: '西安市高新区示例路 18 号', contactName: '', shortName: '云启办公',
  intro: '为企业提供办公空间规划、家具配置和交付服务，覆盖共享办公、会议空间和企业总部等场景。',
  honor: '', logo: '', photo: '',
};

const library = {
  products: [
    { id: 'product-a', name: '模块化办公家具', detail: '浅橡木饰面 · 四人组合', photo: './assets/ai-website-office-demo.jpg',
      body: '桌面、储物和隔断可组合配置，支持工位扩容和布局调整。' },
    { id: 'product-b', name: '会议空间方案', detail: '支持视频会议', source: 'Word 导入', body: '提供会议桌布置、视频协作设备和空间布线建议。' },
  ],
  cases: [
    { id: 'case-a', name: '研发团队办公空间改造', detail: '企业服务', body: '在原有办公区增加协作区域和独立电话间，分阶段完成交付。' },
  ],
  news: [
    { id: 'news-a', name: '开放办公区配置指南', detail: '产品资讯', body: '梳理桌面布局、储物比例和公共通道等配置要点。', published: true },
    { id: 'news-b', name: '混合会议空间的布置清单', detail: '行业动态', body: '从座位视角、视频设备和电源布置三个方面整理设计事项。', published: false },
  ],
};

const sites = [{
  id: 'site-a', name: '云启办公空间官网', domain: websiteDomain, intro: company.intro,
  pages: 12, leads: 3, online: true, updated: '2026-12-06 10:30',
}];

const regions = [
  ['西安市', '雁塔区'], ['西安市', '高新区'], ['西安市', '未央区'], ['西安市', '长安区'],
  ['西安市', '碑林区'], ['西安市', '莲湖区'], ['西安市', '新城区'], ['西安市', '灞桥区'],
  ['西安市', '临潼区'], ['西安市', '阎良区'], ['西安市', '高陵区'], ['西安市', '鄠邑区'],
  ['西安市', '蓝田县'], ['西安市', '周至县'], ['咸阳市', '秦都区'], ['咸阳市', '渭城区'],
  ['咸阳市', '兴平市'], ['宝鸡市', '渭滨区'], ['宝鸡市', '金台区'], ['渭南市', '临渭区'],
  ['铜川市', '耀州区'], ['延安市', '宝塔区'], ['汉中市', '汉台区'], ['安康市', '汉滨区'],
];
const branchStatuses = ['online', 'online', 'online', 'pending', 'approved', 'draft', 'rejected', 'failed'];
const branches = regions.map(([city, name], index) => {
  const status = branchStatuses[index] ?? 'online';
  const stamp = `2026-12-${['06', '05', '04', '03'][Math.floor(index / 6)]}`;
  return {
    id: `BR-${1001 + index}`, city, name, province: '陕西省',
    domain: `city-${index + 1}.${websiteDomain}`, status,
    created: `${stamp} 09:${20 - index % 6}`, updated: `${stamp} 11:${20 - index % 6}`,
  };
});

const initialWorkspace = { company, library, sites, branches };
export const branchLimit = 1000;
export const siteLimit = 1;
export const timestamp = () => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai', dateStyle: 'short', timeStyle: 'short',
}).format(new Date());
export const emptyCompany = () => Object.fromEntries(Object.keys(company).map(key => [key, '']));

export function useWebsiteWorkspace(edition) {
  const key = `geo-zhiwang-workspace-v1-${edition}`;
  const read = (fallback = initialWorkspace) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const [workspace, setWorkspace] = React.useState(() => read());
  const [persistent, setPersistent] = React.useState(true);
  const update = change => {
    const next = change(persistent ? read(workspace) : workspace);
    try { localStorage.setItem(key, JSON.stringify(next)); setPersistent(true); }
    catch { setPersistent(false); }
    setWorkspace(next);
  };
  React.useEffect(() => {
    const sync = event => { if (event.key === key || event.key === null) setWorkspace(read()); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key]);
  return [workspace, update, persistent];
}
