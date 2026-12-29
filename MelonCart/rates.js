// Only the two public JPY endpoints are allowed. Never accept a URL from a tab.
const endpoints = [
  'https://api.coinbase.com/v2/exchange-rates?currency=JPY',
  'https://open.er-api.com/v6/latest/JPY'
];
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id || message?.type !== 'meloncart-rates' ||
      ![0,1].includes(message.provider)) return;
  fetch(endpoints[message.provider], {
    credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(8000)
  }).then(res => res.ok ? res.json() : null).then(reply, () => reply(null));
  return true;
});
