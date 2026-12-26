import { useEffect, useState } from 'react';

export default function HomePage() {
  const [result, setResult] = useState<string>('running...');
  const [promiseTrySrc, setPromiseTrySrc] = useState<string>('');

  useEffect(() => {
    (async () => {
      setPromiseTrySrc(Function.prototype.toString.call(Promise.try));
      try {
        // pdf.js v6 MessageHandler 的调用方式：Promise.try(action, data.data)
        // 原生规范：第二个及之后的参数会原样转发给回调 fn
        const forwarded = await Promise.try(
          (data: unknown) => data,
          ['g_d0_img_p2_1', 'CopyLocalImage', { imageRef: '16R' }],
        );
        const argCount = await Promise.try((...args: unknown[]) => args.length, 1, 2, 3);
        const ok = Array.isArray(forwarded) && argCount === 3;
        setResult(
          ok
            ? `OK（原生行为正常）：Promise.try 正确转发了参数，argCount=${argCount}`
            : `BUG 复现：Promise.try 丢失了参数！期望 forwarded 为 3 元素数组，实际收到 ${JSON.stringify(
                forwarded,
              )}；argCount=${argCount}（期望 3）`,
        );
      } catch (e: any) {
        setResult(`BUG 复现（抛错）：${e?.name}: ${e?.message}`);
      }
    })();
  }, []);

  return (
    <div style={{ padding: 32, fontFamily: 'sans-serif', lineHeight: 1.8 }}>
      <h2>Umi 默认 polyfill 覆盖原生 Promise.try 最小复现</h2>
      <p style={{ fontSize: 18, fontWeight: 'bold' }} id="result">
        {result}
      </p>
      <div>
        <strong>Promise.try.toString()（core-js 会伪装成 native code）：</strong>
        <pre style={{ background: '#f5f5f5', padding: 12 }}>{promiseTrySrc}</pre>
      </div>
    </div>
  );
}
