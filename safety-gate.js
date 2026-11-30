/* Conservative keyword signal gate. This is not a clinical or comprehensive risk detector. */
(function (global) {
  'use strict';
  const patterns = [
    /tự\s*(?:tử|sát|hại|làm\s*đau)/i,
    /không\s*(?:muốn|muon)\s*(?:sống|song|tồn\s*tại|tồn\s*tai)/i,
    /muốn\s*chết/i,
    /kết\s*thúc\s*cuộc\s*đời/i,
    /không\s*còn\s*muốn\s*sống/i,
    /hurt\s*myself|kill\s*myself|suicid(?:e|al)/i
  ];
  function assess(text) {
    const value = String(text || '').slice(0, 5000);
    const matched = patterns.some(pattern => pattern.test(value));
    return {
      signal: matched,
      route: matched ? 'luong_1_tu_hai' : 'undetermined',
      reason: matched ? 'possible-safety-signal' : null,
      requiresHumanSupport: matched,
      disclaimer: 'Tín hiệu sàng lọc bảo thủ; không phải chẩn đoán và không thể phát hiện mọi tình huống.'
    };
  }
  global.OISA = global.OISA || {};
  global.OISA.safety = Object.freeze({ assess });
})(window);
