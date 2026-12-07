const recordPrefix = 'geo-sale-order-v1:';
const legacyKey = 'geo-sale-report-quote-v1';

function readRecord(key) {
  const value = localStorage.getItem(key);
  if (!value) return null;
  try {
    const record = JSON.parse(value);
    return record && typeof record === 'object' ? record : null;
  } catch {
    return null;
  }
}

export function getOrder(id) {
  const record = readRecord(recordPrefix + id);
  return record?.id === id && ['draft', 'submitted'].includes(record.status)
    && Number.isFinite(record.quote?.subtotal) && Array.isArray(record.quote?.additions) ? record : null;
}

export function listOrders() {
  const orders = [];
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (!key?.startsWith(recordPrefix)) continue;
    const order = getOrder(key.slice(recordPrefix.length));
    if (order) orders.push(order);
  }
  return orders.sort((first, second) => Date.parse(second.updatedAt) - Date.parse(first.updatedAt));
}

export function putOrder(record) {
  if (getOrder(record.id)?.status === 'submitted') throw new Error('订单已提交，请从订单列表查看。');
  localStorage.setItem(recordPrefix + record.id, JSON.stringify(record));
}

export function deleteDraft(id) {
  if (getOrder(id)?.status !== 'draft') return false;
  localStorage.removeItem(recordPrefix + id);
  return true;
}

export function migrateSavedQuote(toDraft) {
  const saved = readRecord(legacyKey);
  if (!saved || (!saved.savedAt && !saved.selections && !saved.custom)) return false;
  if (!getOrder('legacy')) putOrder(toDraft(saved));
  localStorage.removeItem(legacyKey);
  return true;
}

export function isOrderStorageKey(key) {
  return key === null || key.startsWith(recordPrefix);
}

export function orderNumber(record) {
  return `DD-${record.id === 'legacy' ? '旧报价' : record.id.slice(0, 8).toUpperCase()}`;
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}
