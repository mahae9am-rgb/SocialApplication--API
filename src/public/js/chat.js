const SERVER = 'http://localhost:9000'; // your backend
const API = { friends: '/api/user/friends', groups: '/api/user/groups' };

const token = sessionStorage.getItem('token');
if (!token) location.href = 'index.html';

const $ = (id) => document.getElementById(id);
const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
const myId = String(payload.sub);
$('me').textContent = payload.name || 'Me';

const state = { active: null }; // { type: 'private' | 'group', id, name }

function logout() {
  sessionStorage.removeItem('token');
  location.href = 'index.html';
}

async function api(path) {
  const res = await fetch(`${SERVER}${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 401) logout();
  const json = await res.json().catch(() => null);
  if (!json) throw new Error(`Route not found: ${path}`);
  if (!res.ok) throw new Error(json.message || 'Request failed');
  return json.data;
}

// ---------- sidebar lists ----------
function renderList(listId, items, emptyText) {
  const ul = $(listId);
  ul.innerHTML = '';
  if (!items.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = emptyText;
    ul.appendChild(li);
    return;
  }
  items.forEach((item) => {
    const isGroup = !item.userName;
    const name = isGroup ? item.name : item.userName;
    const li = document.createElement('li');
    li.tabIndex = 0;

    const icon = document.createElement('span');
    if (isGroup) {
      icon.className = 'gicon';
      icon.textContent = '#';
    } else {
      icon.className = 'dot' + (item.online ? ' on' : '');
      li.dataset.uid = item._id;
    }
    const count = isGroup ? (item.membersCount ?? item.users?.length) : undefined;
    li.append(icon, count === undefined ? name : `${name} (${count})`);

    const open = () => {
      document.querySelectorAll('li').forEach((el) => el.classList.remove('active'));
      li.classList.add('active');
      openChat({ type: isGroup ? 'group' : 'private', id: String(item._id), name });
    };
    li.addEventListener('click', open);
    li.addEventListener('keydown', (e) => e.key === 'Enter' && open());
    ul.appendChild(li);
  });
}

async function load(listId, path, emptyText) {
  try {
    const data = await api(path);
    renderList(listId, Array.isArray(data) ? data : [], emptyText);
  } catch (err) {
    renderList(listId, [], err.message);
  }
}
load('friends', API.friends, 'No friends yet');
load('groups', API.groups, 'No groups yet');

// ---------- open a conversation ----------
function addNote(text) {
  const p = document.createElement('div');
  p.className = 'note';
  p.textContent = text;
  $('messages').appendChild(p);
}

async function openChat(chat) {
  state.active = chat;
  $('title').textContent = chat.name;
  $('typing').textContent = '';
  $('form').hidden = false;
  const box = $('messages');
  box.className = 'chat';
  box.innerHTML = '';

  const path = chat.type === 'group' ? `/api/user/group/${chat.id}/messages` : `/api/user/message/${chat.id}`;
  try {
    const data = await api(path);
    const list = Array.isArray(data) ? data : (data.messages ?? []);
    if (state.active !== chat) return; // the user clicked another chat meanwhile
    if (!list.length) addNote('No messages yet. Say hi!');
    list.forEach(addMessage);
  } catch (err) {
    addNote(err.message);
  }
}

// ---------- messages ----------
// message shape from the backend: { senderId, to, text, createdAt }
const senderOf = (m) => String(m.senderId ?? m.sender ?? m.from ?? '');

function addMessage(m) {
  const box = $('messages');
  box.querySelector('.note')?.remove();

  const div = document.createElement('div');
  div.className = 'msg ' + (senderOf(m) === myId ? 'me' : 'them');

  const time = document.createElement('small');
  time.textContent = m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

  div.append(time, m.text); // text node, never parsed as HTML
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

// a private message arrives (also echoed to the sender)
function onPrivateMessage(m) {
  const a = state.active;
  if (a?.type !== 'private') return;
  const receiver = String(m.to ?? m.receiverId ?? '');
  if ([senderOf(m), receiver].includes(a.id)) addMessage(m);
}

// a group message arrives
function onGroupMessage(m) {
  const a = state.active;
  if (a?.type === 'group' && String(m.to ?? m.groupId) === a.id) addMessage(m);
}

// ---------- send ----------
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = $('input').value.trim();
  const a = state.active;
  if (!text || !a) return;

  const event = a.type === 'group' ? 'GroupMessage' : 'send_message';
  const body = a.type === 'group' ? { groupId: a.id, text } : { to: a.id, text };

  // the ack is only a confirmation; the message itself comes back through the receive handlers
  socket.emit(event, body, (res) => {
    if (!res?.ok) alert(res?.error || 'Message was not sent');
  });
  $('input').value = '';
});

// ---------- typing ----------
let lastTyping = 0;
$('input').addEventListener('input', () => {
  const a = state.active;
  if (!a || Date.now() - lastTyping < 1000) return; // at most once per second
  lastTyping = Date.now();
  socket.emit('typing', a.type === 'group' ? { groupId: a.id } : { to: a.id });
});

let hideTimer;
function onTyping({ from, groupId }) {
  const a = state.active;
  if (!a) return;
  const here = groupId ? a.type === 'group' && a.id === String(groupId) : a.type === 'private' && a.id === String(from);
  if (!here) return;
  $('typing').textContent = 'typing...';
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => ($('typing').textContent = ''), 1500);
}

// ---------- socket: status, presence and events ----------
const setStatus = (on) => {
  $('status').textContent = on ? 'online' : 'offline';
  $('statusDot').classList.toggle('on', on);
};
const setOnline = (userId, on) =>
  document.querySelectorAll(`li[data-uid="${userId}"] .dot`).forEach((d) => d.classList.toggle('on', on));

const socket = io(SERVER, { auth: { token } });
socket.on('connect', () => setStatus(true));
socket.on('disconnect', () => setStatus(false));
socket.on('connect_error', (err) => {
  setStatus(false);
  if (/token|auth|jwt|unauthorized/i.test(err.message)) logout();
});
socket.on('user_online', ({ userId }) => setOnline(userId, true));
socket.on('user_offline', ({ userId }) => setOnline(userId, false));
socket.on('new_message', onPrivateMessage);
socket.on('GroupMessage', onGroupMessage);
socket.on('user_typing', onTyping);

$('logout').addEventListener('click', logout);
