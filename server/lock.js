export function lockPage(message = "") {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Private scrapbook</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100svh;display:grid;place-items:center;background-color:#f7ebda;background-image:repeating-linear-gradient(91deg,#b9936210 0,transparent 2px,transparent 9px),radial-gradient(ellipse at 50% 32%,#fff9ee,transparent 75%);color:#402719;font:16px system-ui,sans-serif;padding:24px}
main{width:min(100%,390px);position:relative;padding:46px clamp(22px,7vw,42px) 38px;background:linear-gradient(#fff,#fffbf5);box-shadow:0 16px 42px #6640231f,0 2px 5px #66402322;text-align:center}
main:before{content:"";position:absolute;top:-14px;left:calc(50% - 58px);width:116px;height:32px;background:#f7d09399;transform:rotate(-5deg);clip-path:polygon(0 0,100% 0,98% 33%,100% 65%,98% 100%,0 100%,2% 66%,0 30%,2% 20%)}
h1{font:italic 600 clamp(26px,6vw,33px) Georgia,serif;margin:14px 0 28px}
label{display:block;text-align:left;font-size:14px;font-weight:600}
input,button{width:100%;padding:14px;border-radius:10px;font:inherit}
input{margin:8px 0 16px;text-align:center;letter-spacing:.15em;background:white;border:1px solid #d5bfa8}
button{border:0;background:#472916;color:white;font-weight:600;cursor:pointer}
button:hover{background:#6d381c}
:focus-visible{outline:3px solid #f49328;outline-offset:3px}
p{font-size:14px;color:#9b3214;margin:0 0 16px}
</style></head><body><main>
<svg aria-hidden="true" width="56" viewBox="0 0 60 52"><path d="M31 47C16 35 2 26 5 13C9 0 24 5 29 17C34 3 52 1 55 14Q58 27 31 47Z" fill="#ffb445" stroke="#582c10" stroke-width="3" stroke-linejoin="round"/><path d="M12 18Q11 11 17 12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>
<h1>Private scrapbook</h1>
<form method="post" action="/unlock">
<label for="code">Enter the passcode</label>
<input type="password" autocomplete="current-password" name="passcode" id="code" maxlength="128" required autofocus>
${message ? '<p role="alert">' + message + "</p>" : ""}
<button type="submit">Open scrapbook</button>
</form></main></body></html>`;
}
