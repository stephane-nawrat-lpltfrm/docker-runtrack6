const express = require('express');
const os = require('os');
const app = express();
const PORT = 3000;

app.get('/', (req, res) => {
  const uptime = process.uptime();
  const memUsage = process.memoryUsage();
  
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      background: #0a0a0a; 
      color: #e0e0e0; 
      font-family: 'SF Mono', Monaco, 'Courier New', monospace;
      padding: 40px;
      line-height: 1.6;
    }
    .container { max-width: 800px; margin: 0 auto; }
    h1 { 
      font-size: 14px; 
      font-weight: 400; 
      letter-spacing: 2px;
      margin-bottom: 15px;
      color: #666;
    }
    .intro {
      color: #888;
      font-size: 12px;
      line-height: 1.8;
      margin-bottom: 40px;
      border-left: 2px solid #333;
      padding-left: 15px;
    }
    .section { margin-bottom: 30px; }
    .label { 
      color: #666; 
      font-size: 11px; 
      text-transform: uppercase; 
      letter-spacing: 1px;
      margin-bottom: 8px;
    }
    .value { 
      color: #e0e0e0; 
      font-size: 13px; 
      padding-left: 20px;
    }
    .grid { 
      display: grid; 
      grid-template-columns: 1fr 1fr; 
      gap: 20px; 
    }
    @media (max-width: 600px) {
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>RUNTRACK 6 — TECHNICAL DIAGNOSTIC</h1>
    
    <div class="intro">
      Container runtime introspection via Node.js APIs.<br>
      Production pattern for health checks, observability endpoints, and debugging.<br>
      Real-time system metrics refresh on each request.
    </div>
    
    <div class="grid">
      <div class="section">
        <div class="label">Container</div>
        <div class="value">${os.hostname()}</div>
      </div>
      
      <div class="section">
        <div class="label">Node.js</div>
        <div class="value">${process.version}</div>
      </div>
      
      <div class="section">
        <div class="label">Platform</div>
        <div class="value">${process.platform} / ${process.arch}</div>
      </div>
      
      <div class="section">
        <div class="label">Process ID</div>
        <div class="value">${process.pid}</div>
      </div>
      
      <div class="section">
        <div class="label">Uptime</div>
        <div class="value">${Math.floor(uptime)}s</div>
      </div>
      
      <div class="section">
        <div class="label">Memory (RSS)</div>
        <div class="value">${(memUsage.rss / 1024 / 1024).toFixed(2)} MB</div>
      </div>
      
      <div class="section">
        <div class="label">Memory (Heap Used)</div>
        <div class="value">${(memUsage.heapUsed / 1024 / 1024).toFixed(2)} MB</div>
      </div>
      
      <div class="section">
        <div class="label">CPUs</div>
        <div class="value">${os.cpus().length} cores</div>
      </div>
      
      <div class="section">
        <div class="label">Total Memory</div>
        <div class="value">${(os.totalmem() / 1024 / 1024 / 1024).toFixed(2)} GB</div>
      </div>
      
      <div class="section">
        <div class="label">Free Memory</div>
        <div class="value">${(os.freemem() / 1024 / 1024 / 1024).toFixed(2)} GB</div>
      </div>
      
      <div class="section">
        <div class="label">User Agent</div>
        <div class="value">${req.get('user-agent')?.slice(0, 40)}...</div>
      </div>
      
      <div class="section">
        <div class="label">Request Time</div>
        <div class="value">${new Date().toISOString()}</div>
      </div>
    </div>
  </div>
</body>
</html>
  `);
});

app.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});
