                    
     
               
                    
             
                   
                     
                     
        
     
     
                
                      
      

                      
     
               
             
                   
                     
                     
        
                        
     
     
                
                      
      

                  
             
                
                 
                   
                                
               
                 
  

const tokenKey = 'mesh_login_token';
const app = document.querySelector                ('#app');

const library              = [
  {
    id: 'song-1',
    title: '夜色航线',
    artist: 'Blue Harbor',
    duration: '04:18',
    type: 'MV',
    mood: '流行',
    accent: '#2fb387',
  },
  {
    id: 'song-2',
    title: '霓虹回声',
    artist: 'Echo Room',
    duration: '03:46',
    type: 'Live',
    mood: '电子',
    accent: '#d36f42',
  },
  {
    id: 'song-3',
    title: '慢速星球',
    artist: 'Luna Set',
    duration: '05:02',
    type: 'MV',
    mood: '轻音乐',
    accent: '#5271ff',
  },
  {
    id: 'song-4',
    title: '城市烟火',
    artist: 'Metro Band',
    duration: '04:33',
    type: 'Video',
    mood: '摇滚',
    accent: '#bd5836',
  },
];

let playQueue              = [library[0], library[1]];
let currentItem            = playQueue[0];

if (!app) {
  throw new Error('Missing #app root');
}

bootstrap();

async function bootstrap()                {
  const token = localStorage.getItem(tokenKey);

  if (!token) {
    renderLogin();
    return;
  }

  try {
    const session = await request                 ('/api/session', {
      headers: {
        authorization: `Bearer ${token}`,
      },
    });

    if (session.ok) {
      renderDashboard(session.user.name, session.user.role);
      return;
    }
  } catch {
    localStorage.removeItem(tokenKey);
  }

  renderLogin();
}

function renderLogin()       {
  app.innerHTML = `
    <section class="shell">
      <aside class="brand-panel">
        <img class="brand-image" src="/assets/login-hero.png" alt="" />
        <div class="brand-overlay"></div>
        <div class="brand-content">
          <div class="brand-topline">
            <span class="brand-mark">M</span>
            <span>Mesh Console</span>
          </div>
          <div class="brand-copy">
            <p class="eyebrow">点歌与视频播放系统</p>
            <h1>Mesh 点播台</h1>
            <p>统一管理歌曲点播、播放队列和视频大屏，让现场播放更清楚、更顺手。</p>
          </div>
          <div class="brand-stats" aria-label="系统能力">
            <span>Song Request</span>
            <span>Video Player</span>
            <span>Queue Control</span>
          </div>
        </div>
      </aside>
      <section class="login-panel" aria-label="登录">
        <form class="login-box" id="login-form">
          <div class="login-visual" aria-hidden="true">
            <div class="orbital orbital-one"></div>
            <div class="orbital orbital-two"></div>
            <div class="login-visual-card">
              <span class="pulse-dot"></span>
              <span>Media Gateway</span>
            </div>
          </div>
          <div class="login-heading">
            <span class="login-dot"></span>
            <span>播放系统入口</span>
          </div>
          <h2>欢迎回来</h2>
          <p>登录后进入点歌与视频播放后台</p>
          <div class="login-tabs" aria-label="登录方式">
            <button class="login-tab active" type="button">账号登录</button>
            <button class="login-tab" type="button">验证码</button>
          </div>
          <div class="field">
            <label for="username">用户名</label>
            <input id="username" name="username" autocomplete="username" required value="admin" />
          </div>
          <div class="field">
            <label for="password">密码</label>
            <input id="password" name="password" type="password" autocomplete="current-password" required value="admin123" />
          </div>
          <div class="login-options">
            <label class="remember">
              <input type="checkbox" checked />
              <span>保持登录</span>
            </label>
            <button class="link-button" type="button">忘记密码</button>
          </div>
          <button class="primary-button" type="submit">登录</button>
          <p class="message" id="message" role="status"></p>
          <div class="security-note">
            <span>点歌队列</span>
            <span>视频播放</span>
            <span>权限保护</span>
          </div>
        </form>
      </section>
    </section>
  `;

  const form = document.querySelector                 ('#login-form');
  const message = document.querySelector                      ('#message');
  const button = document.querySelector                   ('.primary-button');

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const username = String(formData.get('username') ?? '');
    const password = String(formData.get('password') ?? '');

    if (button) {
      button.disabled = true;
      button.textContent = '登录中';
    }

    if (message) {
      message.textContent = '';
    }

    try {
      const response = await request               ('/api/login', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        if (message) {
          message.textContent = response.message;
        }
        return;
      }

      localStorage.setItem(tokenKey, response.token);
      renderDashboard(response.user.name, response.user.role);
    } catch {
      if (message) {
        message.textContent = '连接服务失败，请稍后重试';
      }
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = '登录';
      }
    }
  });
}

function renderDashboard(name        , role        )       {
  app.innerHTML = `
    <section class="media-dashboard">
      <aside class="media-sidebar">
        <div class="media-brand">
          <span class="brand-mark">M</span>
          <div>
            <strong>Mesh 点播台</strong>
            <span>点歌与视频播放</span>
          </div>
        </div>
        <nav class="media-nav" aria-label="功能导航">
          <button class="active" type="button">点歌大厅</button>
          <button type="button">播放队列</button>
          <button type="button">视频库</button>
          <button type="button">系统设置</button>
        </nav>
        <div class="operator-card">
          <span>当前账号</span>
          <strong>${escapeHtml(name)}</strong>
          <small>${escapeHtml(role)}</small>
        </div>
      </aside>

      <main class="media-main">
        <header class="media-topbar">
          <div>
            <p class="eyebrow dark">KTV / 现场播放控制台</p>
            <h1>点歌和视频播放系统</h1>
          </div>
          <div class="topbar-actions">
            <button class="ghost-button" id="clear-queue-button" type="button">清空队列</button>
            <button class="ghost-button" id="logout-button" type="button">退出</button>
          </div>
        </header>

        <section class="player-layout">
          <section class="request-panel">
            <div class="panel-title">
              <div>
                <h2>点歌列表</h2>
                <p>选择歌曲加入右侧播放队列</p>
              </div>
              <span>${library.length} 首</span>
            </div>
            <label class="search-box">
              <span>搜索</span>
              <input id="song-search" placeholder="歌名 / 歌手 / 风格" />
            </label>
            <div class="song-list" id="song-list">
              ${renderLibrary(library)}
            </div>
          </section>

          <section class="stage-panel">
            <div class="video-stage" style="--stage-accent: ${currentItem.accent}">
              <div class="stage-screen">
                <div class="stage-glow"></div>
                <div class="play-symbol">▶</div>
                <div class="visual-bars" aria-hidden="true">
                  <span></span><span></span><span></span><span></span><span></span>
                </div>
              </div>
              <div class="stage-meta">
                <span>正在播放</span>
                <h2>${escapeHtml(currentItem.title)}</h2>
                <p>${escapeHtml(currentItem.artist)} · ${currentItem.type} · ${currentItem.duration}</p>
              </div>
            </div>
            <div class="control-strip">
              <button type="button" id="prev-button">上一首</button>
              <button class="main-control" type="button" id="play-button">播放 / 暂停</button>
              <button type="button" id="next-button">下一首</button>
              <button class="danger-control" type="button" id="skip-current-button">跳过当前</button>
            </div>
          </section>

          <aside class="queue-panel">
            <div class="panel-title">
              <div>
                <h2>播放队列</h2>
                <p>点击歌曲即可切换播放</p>
              </div>
              <span>${playQueue.length} 首</span>
            </div>
            <div class="queue-list" id="queue-list">
              ${renderQueue()}
            </div>
            <div class="status-grid">
              <div>
                <span>播放模式</span>
                <strong>顺序播放</strong>
              </div>
              <div>
                <span>大屏状态</span>
                <strong>已连接</strong>
              </div>
              <div>
                <span>音量</span>
                <strong>78%</strong>
              </div>
            </div>
          </aside>
        </section>
      </main>
    </section>
  `;

  bindDashboardEvents(name, role);
}

function bindDashboardEvents(name        , role        )       {
  document.querySelector                   ('#logout-button')?.addEventListener('click', async () => {
    const token = localStorage.getItem(tokenKey);

    if (token) {
      await request('/api/logout', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${token}`,
        },
      }).catch(() => undefined);
    }

    localStorage.removeItem(tokenKey);
    renderLogin();
  });

  document.querySelector                   ('#clear-queue-button')?.addEventListener('click', () => {
    playQueue = [currentItem];
    renderDashboard(name, role);
  });

  document.querySelector                  ('#song-search')?.addEventListener('input', (event) => {
    const keyword = (event.currentTarget.value ?? '').trim().toLowerCase();
    const filtered = library.filter((item) =>
      `${item.title} ${item.artist} ${item.mood}`.toLowerCase().includes(keyword),
    );
    const list = document.querySelector                ('#song-list');

    if (list) {
      list.innerHTML = renderLibrary(filtered);
      bindSongButtons(name, role);
    }
  });

  bindSongButtons(name, role);
  bindQueueButtons(name, role);

  document.querySelector                   ('#next-button')?.addEventListener('click', () => {
    const currentIndex = playQueue.findIndex((item) => item.id === currentItem.id);
    const next = playQueue[currentIndex + 1] ?? playQueue[0] ?? currentItem;
    currentItem = next;
    renderDashboard(name, role);
  });

  document.querySelector                   ('#skip-current-button')?.addEventListener('click', () => {
    skipSong(currentItem.id);
    renderDashboard(name, role);
  });

  document.querySelector                   ('#prev-button')?.addEventListener('click', () => {
    const currentIndex = playQueue.findIndex((item) => item.id === currentItem.id);
    const prev = playQueue[currentIndex - 1] ?? playQueue[playQueue.length - 1] ?? currentItem;
    currentItem = prev;
    renderDashboard(name, role);
  });
}

function bindSongButtons(name        , role        )       {
  document.querySelectorAll                   ('[data-add-song]').forEach((button) => {
    button.addEventListener('click', () => {
      const song = library.find((item) => item.id === button.dataset.addSong);

      if (!song) {
        return;
      }

      playQueue = [...playQueue, song];
      currentItem = playQueue[0] ?? song;
      renderDashboard(name, role);
    });
  });
}

function bindQueueButtons(name        , role        )       {
  document.querySelectorAll                   ('[data-play-song]').forEach((button) => {
    button.addEventListener('click', () => {
      const song = playQueue.find((item) => item.id === button.dataset.playSong);

      if (!song) {
        return;
      }

      currentItem = song;
      renderDashboard(name, role);
    });
  });

  document.querySelectorAll                   ('[data-skip-song]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      skipSong(button.dataset.skipSong ?? '');
      renderDashboard(name, role);
    });
  });
}

function renderLibrary(items             )         {
  if (items.length === 0) {
    return '<p class="empty-state">没有找到匹配的歌曲</p>';
  }

  return items
    .map(
      (item) => `
        <article class="song-card" style="--song-accent: ${item.accent}">
          <div class="album-art">${item.type}</div>
          <div>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.artist)} · ${escapeHtml(item.mood)} · ${item.duration}</p>
          </div>
          <button type="button" data-add-song="${item.id}">点歌</button>
        </article>
      `,
    )
    .join('');
}

function renderQueue()         {
  if (playQueue.length === 0) {
    return '<p class="empty-state">队列为空，请先点歌</p>';
  }

  return playQueue
    .map(
      (item, index) => `
        <article class="queue-item ${item.id === currentItem.id ? 'active' : ''}">
          <button class="queue-play" type="button" data-play-song="${item.id}">
            <span>${String(index + 1).padStart(2, '0')}</span>
            <strong>${escapeHtml(item.title)}</strong>
            <small>${escapeHtml(item.artist)}</small>
          </button>
          <button class="skip-button" type="button" data-skip-song="${item.id}">跳过</button>
        </article>
      `,
    )
    .join('');
}

function skipSong(songId        )       {
  const skippedIndex = playQueue.findIndex((item) => item.id === songId);

  if (skippedIndex < 0) {
    return;
  }

  const skippedCurrent = currentItem.id === songId;
  playQueue = playQueue.filter((item, index) => index !== skippedIndex);

  if (!skippedCurrent) {
    return;
  }

  currentItem = playQueue[skippedIndex] ?? playQueue[skippedIndex - 1] ?? library[0];

  if (playQueue.length === 0) {
    playQueue = [currentItem];
  }
}

async function request   (url        , init              = {})             {
  const response = await fetch(url, init);
  return (await response.json())     ;
}

function escapeHtml(value        )         {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
