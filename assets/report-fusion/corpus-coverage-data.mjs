import { dateAt } from './analysis-data.mjs';

const cutoff = '2026-11-29';
export const corpusPeriods = [
  { id: '7d', days: 7, end: cutoff, label: '近 7 天 · 11.23–11.29' },
  { id: '14d', days: 14, end: cutoff, label: '近 14 天 · 11.16–11.29' },
  { id: 'previous', days: 7, end: dateAt(cutoff, -7), label: '上一周 · 11.16–11.22' },
];
const materialTypes = ['产品与规格', '选购与报价', '交付与售后', '客户案例', '数据与实测'];
export const corpusStatuses = { ready: '已覆盖', review: '待核验', outdated: '待更新', missing: '缺失' };
export const planStatuses = { ready: '可直接创作', blocked: '缺关键资料', incomplete: '待补其他资料' };

const requirements = [
  ['catalog', '产品与规格', '产品线与适用空间', '产品目录', '11-05', '11-07',
    'E1 为紧凑桌型，E2 面向需要较高承载的工位，E3 主打安静办公场景。', '需要在用产品目录及各型号的适用场景。'],
  ['e2-spec', '产品与规格', 'E2 双电机结构与承重', 'E2 产品规格单', '11-06', '11-10',
    'E2 配置双电机。额定承重 100 kg，以均匀分布的静载条件为准。', '需要经产品团队确认的电机配置、承重和测试条件。'],
  ['e3-spec', '产品与规格', 'E3 尺寸与可调高度', 'E3 产品规格单', '11-15', '11-20',
    'E3 示例桌板为 120 × 60 cm，可调高度 72–118 cm。', '需要适用桌板尺寸和实测升降范围。'],
  ['control', '产品与规格', '双电机控制器功能', '控制器说明书', '11-09', '11-11',
    '控制面板可保存常用高度，短按调出预设。首次使用前按说明复位。', '需要产品说明书中的控制器操作及支持功能。'],
  ['compare', '选购与报价', '不同办公场景的选型对照', '选购指南与型号对照表', '11-20', '11-24',
    '小型居家工位优先核对桌板深度。需要多屏和较重设备时，先核对额定承重。', '需要按工位面积、承重和噪声需求整理选型建议。'],
  ['price', '选购与报价', '本期商品价格和配置口径', '渠道价格表', '11-07', '11-10',
    '11 月上旬价格表含 E1 与 E2 的标准桌板配置，有效期至 11 月 22 日。', '请补充最新价格表，确认适用渠道、配置与有效期。', '11-22'],
  ['quote', '选购与报价', '批量采购报价与费用构成', '企业采购报价模板', '11-17', '11-23',
    '采购报价按桌体、运输、安装分项列出，具体费用根据送装城市和批量确定。', '需要分项采购报价及其适用条件。'],
  ['installation', '交付与售后', '安装步骤及现场条件', '安装交付手册', '11-17', '11-21',
    '先检查台面角位和预留电源，再依次固定桌架、连接控制器和完成升降测试。', '需要安装清单和现场预留条件。'],
  ['delivery', '交付与售后', '配送地区与上门服务范围', '配送与安装服务清单', '11-21', '11-26',
    '服务范围以邮编查询结果为准，偏远地区应在报价前确认上门安装能力。', '需要已确认的配送地区、安装覆盖及例外条件。'],
  ['warranty', '交付与售后', '保修时长、范围及例外', '售后服务政策', '11-07', '11-09',
    '桌架、电机和控制器按部件保修。申请售后时需提供订单和产品编号。', '需要有效的保修政策、覆盖部件及申请条件。'],
  ['support', '交付与售后', '常见故障排查与报修流程', '客服故障指引', '11-24', '11-28',
    '如出现升降不同步，先检查电源与线缆，复位无效时提交工单。', '需要经售后审核的故障指引及报修入口。'],
  ['small-case', '客户案例', '小户型办公工位改造案例', '小型办公室项目记录', '11-17', '11-23',
    '项目采用紧凑桌板，靠墙成组布置；用前后平面图记录动线变化。', '需要可用于内容的项目背景、方案和交付记录。'],
  ['hybrid-case', '客户案例', '混合办公工位配置案例', '混合办公交付复盘', '11-25', '11-28',
    '固定工位与临时工位分区，交付前分别测试通道距离和走线。', '需要可对外引用的案例背景与配置结果。'],
  ['permission', '客户案例', '客户反馈及引用确认', '项目反馈摘录', '11-26', null,
    '交付回访记录了使用反馈，引用对象和可公开范围仍需确认。', '请核验反馈原文，并确认可公开范围和引用版本。'],
  ['noise', '数据与实测', '安静场景的噪声测试结果', 'E3 噪声测试记录', '11-24', null,
    '当前测试记录包含初步读数，测量距离与背景噪声记录仍需复核。', '需补齐测量距离、环境和设备运行条件后核验。'],
  ['stability', '数据与实测', '升降稳定性实测结果', '稳定性测试报告', '11-22', '11-27',
    '完成空载和标准负载两组升降测试，报告列明工况与测试步骤。', '需要受控测试条件及可复核的稳定性结论。'],
  ['benefit', '数据与实测', '改造前后利用率对比数据', null, null, null, null,
    '补齐改造前后工位利用率的同口径统计、采样周期和计算方法。'],
  ['volume', '客户案例', '多城市批量交付的验收材料', null, null, null, null,
    '补齐分城市的交付清单、验收结果和可引用的范围说明。'],
].map(([id, type, name, source, received, verified, excerpt, request, validUntil]) => ({
  id, type, name, source, received: received && '2026-' + received, verified: verified && '2026-' + verified,
  excerpt, request, validUntil: validUntil && '2026-' + validUntil,
}));
const byId = new Map(requirements.map(requirement => [requirement.id, requirement]));

const plans = [
  ['e2-intro', '产品介绍', '云栖 E2 双电机升降桌的适用场景和配置', ['catalog', 'e2-spec', 'control'], ['installation']],
  ['e3-quiet', '产品介绍', '居家办公如何选升降桌？E3 的静音配置分析', ['e3-spec', 'noise'], ['compare', 'control']],
  ['choice', '选购指南', '小户型办公升降桌选购指南', ['catalog', 'compare'], ['e3-spec', 'small-case']],
  ['budget', '选购指南', '预算 1500 元内的升降桌怎么选', ['catalog', 'price', 'compare'], ['installation']],
  ['team-buy', '服务说明', '企业批量采购升降桌的报价、配送与安装', ['quote', 'delivery', 'installation'], ['warranty']],
  ['after-care', '服务说明', '电动升降桌保修与常见故障处理', ['warranty', 'support'], ['installation']],
  ['hybrid', '案例文章', '混合办公工位改造怎样改善空间利用率', ['hybrid-case', 'benefit'], ['permission', 'stability']],
  ['branch', '案例文章', '跨城市办公家具批量交付的验收案例', ['delivery', 'volume'], ['quote', 'permission']],
  ['small-case', '案例文章', '小型办公室工位改造的配置思路', ['small-case', 'compare'], ['permission']],
].map(([id, type, title, keyRequirements, additional]) => ({
  id, type, title,
  demands: [...keyRequirements.map(key => ({ material: byId.get(key), critical: true })),
    ...additional.map(key => ({ material: byId.get(key), critical: false }))],
}));
export const corpusContentTypes = [...new Set(plans.map(plan => plan.type))];

export function materialStatus(material, date) {
  if (!material.received || material.received > date) return 'missing';
  if (!material.verified || material.verified > date) return 'review';
  if (material.validUntil && date > material.validUntil) return 'outdated';
  return 'ready';
}

export function summarizeCorpus(demands) {
  const counts = { ready: 0, review: 0, outdated: 0, missing: 0 };
  let critical = 0;
  let criticalCovered = 0;
  for (const demand of demands) {
    counts[demand.status]++;
    critical += Number(demand.critical);
    criticalCovered += Number(demand.critical && demand.status === 'ready');
  }
  return { ...counts, total: demands.length, critical, criticalCovered,
    criticalGaps: critical - criticalCovered,
    coverage: demands.length ? counts.ready / demands.length : null,
    criticalCoverage: critical ? criticalCovered / critical : null,
  };
}

function snapshot(selected, date) {
  const rows = selected.map(plan => {
    const demands = plan.demands.map(demand => ({ ...demand, plan, status: materialStatus(demand.material, date) }));
    const stats = summarizeCorpus(demands);
    const readiness = stats.criticalGaps ? 'blocked' : stats.ready === stats.total ? 'ready' : 'incomplete';
    return { plan, demands, stats, readiness };
  });
  const demands = rows.flatMap(row => row.demands);
  return { date, rows, demands, readyPlans: rows.filter(row => row.readiness === 'ready').length, ...summarizeCorpus(demands) };
}

export function corpusCoverageReport({ periodId, contentType }) {
  const period = corpusPeriods.find(item => item.id === periodId) ?? corpusPeriods[0];
  const start = dateAt(period.end, 1 - period.days);
  const previousDate = dateAt(start, -1);
  const selected = plans.filter(plan => !contentType || plan.type === contentType);
  const current = snapshot(selected, period.end);
  const previous = snapshot(selected, previousDate);
  const daily = Array.from({ length: period.days }, (_, index) => {
    const { date, coverage, criticalCoverage, ready, total, criticalCovered, critical } = snapshot(selected, dateAt(start, index));
    return { date, coverage, criticalCoverage, ready, total, criticalCovered, critical };
  });
  const types = materialTypes.map(type => {
    const demands = current.demands.filter(demand => demand.material.type === type);
    return { type, demands, ...summarizeCorpus(demands) };
  }).filter(row => row.total > 0).sort((a, b) => b.criticalGaps - a.criticalGaps || a.coverage - b.coverage);
  return { start, end: period.end, previousDate, current, previous, daily, types };
}
