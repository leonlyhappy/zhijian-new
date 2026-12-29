// Recommended order only. No monitoring data, placement status or scheduled dates.
export const waves = [
  { name: "权威报道", reason: "先向权威媒体提供可独立核实的事实与采访线索，是否刊发由编辑决定。" },
  {
    name: "行业解读",
    reason: "用技术资料和获授权的案例解释适用条件。同等条件下，优先选择在目标行业有较多可核实引用的媒体。",
  },
  { name: "多渠道传播", reason: "把核实过的内容改写为地方案例和实用指南，注明原始出处，方便更多人查阅。" },
  { name: "评测讨论", reason: "邀请真实使用者分享实测过程和局限，注明样品来源与合作关系，保留独立意见。" },
];
// Use the outlet's editorial role, not its AI affiliation or the buyer's decision stage.
const overrides = {
  caixin: 1,
  yicai: 1,
  jiemian: 1,
  aliyun: 2,
  wenku: 2,
  zol: 4,
};
const byCategory = [2, 3, 4, 2, 2, 1, 3, 3];
const firstCategories = [[], [5, 3, 1], [0, 4, 3, 1], [6, 7, 1], [2, 0, 1]];
export function categoryRank(id, wave) {
  const order = firstCategories[wave] || [];
  const position = order.indexOf(id);
  return position < 0 ? order.length + id : position;
}
export function waveOf(topic) {
  return overrides[topic.outlet] ?? byCategory[topic.channel] ?? 3;
}
export function waveName(number) {
  return `第 ${number} 批 · ${waves[number - 1].name}`;
}
