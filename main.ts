Deno.serve(async (req) => {
  const url = new URL(req.url);

  // --- PART 1: VIDEO PROXY LOGIC ---
  // Listens on /proxy?url=...
  if (url.pathname === "/proxy") {
    const targetUrl = url.searchParams.get("url");

    if (!targetUrl) {
      return new Response("Error: Missing 'url' parameter.", { status: 400 });
    }

    try {
      const requestHeaders = new Headers();
      // Pass 'Range' header for video seeking support
      if (req.headers.has("range")) {
        requestHeaders.set("range", req.headers.get("range")!);
      }

      const response = await fetch(targetUrl, {
        headers: requestHeaders,
      });

      // Copy headers from the original source to support streaming
      const responseHeaders = new Headers(response.headers);
      responseHeaders.set("Access-Control-Allow-Origin", "*");

      return new Response(response.body, {
        status: response.status,
        headers: responseHeaders,
      });

    } catch (error) {
      return new Response("Failed to fetch video source.", { status: 500 });
    }
  }

  // --- PART 2: UI GENERATOR PAGE ---
  // Visits to root "/" will show the Link Generator
  const html = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Deno Video Proxy Generator</title>
    <style>
      body { font-family: sans-serif; background: #1a1a1a; color: #fff; padding: 20px; display: flex; flex-direction: column; align-items: center; }
      .container { max-width: 600px; width: 100%; background: #2a2a2a; padding: 20px; border-radius: 10px; box-shadow: 0 4px 10px rgba(0,0,0,0.5); }
      h2 { text-align: center; margin-bottom: 20px; color: #4caf50; }
      label { display: block; margin-bottom: 5px; font-weight: bold; }
      input { width: 100%; padding: 10px; margin-bottom: 15px; border-radius: 5px; border: 1px solid #444; background: #333; color: #fff; box-sizing: border-box; }
      button { width: 100%; padding: 12px; background: #4caf50; color: white; border: none; border-radius: 5px; font-size: 16px; cursor: pointer; margin-bottom: 10px; }
      button:hover { background: #45a049; }
      .result-box { margin-top: 20px; padding: 15px; background: #333; border-radius: 5px; word-break: break-all; display: none; }
      .copy-btn { background: #2196F3; margin-top: 10px; }
      .copy-btn:hover { background: #0b7dda; }
    </style>
  </head>
  <body>
    <div class="container">
      <h2>Video Proxy Link Generator</h2>
      
      <label>Enter Original Video URL:</label>
      <input type="text" id="originalUrl" placeholder="https://example.com/video.mp4">
      
      <button onclick="generateLink()">Generate Proxy Link</button>

      <div class="result-box" id="resultArea">
        <label>Your Deno Proxy Link:</label>
        <div id="generatedLink" style="color: #81c784; margin-bottom: 10px;"></div>
        <button class="copy-btn" onclick="copyLink()">Copy to Clipboard</button>
      </div>
    </div>

    <script>
      function generateLink() {
        const input = document.getElementById('originalUrl').value.trim();
        if (!input) return alert("Please enter a URL");

        // Construct the proxy link using the current domain
        const currentDomain = window.location.origin;
        const proxyLink = currentDomain + "/proxy?url=" + input;

        document.getElementById('generatedLink').textContent = proxyLink;
        document.getElementById('resultArea').style.display = 'block';
      }

      function copyLink() {
        const linkText = document.getElementById('generatedLink').textContent;
        navigator.clipboard.writeText(linkText).then(() => {
          alert("Link Copied!");
        });
      }
    </script>
  </body>
  </html>
  `;

  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
});
