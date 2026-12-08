const express = require("express");
const http = require("http");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true } });
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "store.json");
fs.mkdirSync(DATA_DIR, { recursive: true });

const db = loadDB();
function loadDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
  catch { return { users: {}, worlds: [], reports: [], moderation: [] }; }
}
function saveDB() {
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}
const sessions = new Map();
const guestUsers = new Map();
const online = new Map();
const chatTimes = new Map();
const moveTimes = new Map();
const clean = (v, n=24) => String(v || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0,n);
const validName = v => /^[a-zA-Z0-9_]{3,18}$/.test(v);
const hash = (password, salt) => crypto.scryptSync(password, salt, 64).toString("hex");
const safeUser = u => ({ username:u.username, coins:u.coins, color:u.color, hat:u.hat, createdAt:u.createdAt, wins:u.wins, level:u.level, xp:u.xp });
const token = () => crypto.randomBytes(32).toString("hex");
function auth(req, res, next) {
  const t = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const username = sessions.get(t);
  const user = username && (db.users[username] || guestUsers.get(username));
  if (!user) return res.status(401).json({ error:"Inicia sesión para continuar." });
  req.user = user; req.token = t; next();
}
app.use(express.json({ limit:"1mb" }));
app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_req,res)=>res.json({ok:true,app:"ROBLOX WORLD",online:online.size}));
app.post("/api/register", (req,res) => {
  const username = clean(req.body.username,18);
  const password = String(req.body.password || "");
  if (!validName(username)) return res.status(400).json({error:"El usuario debe tener 3–18 caracteres: letras, números o _."});
  if (password.length < 8 || password.length > 72) return res.status(400).json({error:"La contraseña debe tener entre 8 y 72 caracteres."});
  if (db.users[username.toLowerCase()]) return res.status(409).json({error:"Ese usuario ya existe."});
  const salt = crypto.randomBytes(16).toString("hex");
  const u = {username, salt, passwordHash:hash(password,salt), coins:100, color:"#36a8ff", hat:"none", createdAt:Date.now(), wins:0, level:1, xp:0, friends:[]};
  db.users[username.toLowerCase()] = u; saveDB();
  const t=token(); sessions.set(t,username.toLowerCase());
  res.json({token:t,user:safeUser(u)});
});
app.post("/api/login", (req,res) => {
  const key=clean(req.body.username,18).toLowerCase(), u=db.users[key];
  if (!u || !crypto.timingSafeEqual(Buffer.from(hash(String(req.body.password||""),u.salt),"hex"),Buffer.from(u.passwordHash,"hex")))
    return res.status(401).json({error:"Usuario o contraseña incorrectos."});
  const t=token(); sessions.set(t,key); res.json({token:t,user:safeUser(u)});
});
app.post("/api/guest", (_req,res) => {
  const username = "Invitado_" + crypto.randomBytes(3).toString("hex");
  const user = { username, coins:100, color:"#36a8ff", hat:"none", createdAt:Date.now(), wins:0, level:1, xp:0, friends:[], guest:true };
  const t = token();
  guestUsers.set(username, user);
  sessions.set(t, username);
  res.json({ token:t, user:safeUser(user), guest:true });
});
app.post("/api/logout", auth, (req,res)=>{
  const username=sessions.get(req.token);
  sessions.delete(req.token);
  if(username && guestUsers.has(username)) guestUsers.delete(username);
  res.json({ok:true});
});
app.get("/api/me", auth, (req,res)=>res.json({user:safeUser(req.user)}));
app.patch("/api/avatar", auth, (req,res) => {
  const color = /^#[0-9a-f]{6}$/i.test(req.body.color) ? req.body.color : req.user.color;
  const hats = ["none","cap","crown","headphones"];
  const hat = hats.includes(req.body.hat) ? req.body.hat : req.user.hat;
  req.user.color=color;req.user.hat=hat;saveDB();res.json({user:safeUser(req.user)});
});
app.get("/api/worlds", (_req,res)=>res.json({worlds:db.worlds.slice(-60).reverse()}));
app.post("/api/worlds", auth, (req,res) => {
  const title=clean(req.body.title,32)||"Mi mundo";
  const blocks=Array.isArray(req.body.blocks)?req.body.blocks.slice(0,250):[];
  const sanitized=blocks.map(b=>({
    x:clamp(b.x,-40,40),y:clamp(b.y,0,30),z:clamp(b.z,-40,40),
    color:/^#[0-9a-f]{6}$/i.test(b.color)?b.color:"#53a7ff",
    type:["block","platform","tree"].includes(b.type)?b.type:"block"
  }));
  const world={id:crypto.randomBytes(8).toString("hex"),title,creator:req.user.username,createdAt:Date.now(),blocks:sanitized,likes:0};
  db.worlds.push(world); if(db.worlds.length>100)db.worlds.shift();saveDB();res.json({world});
});
app.post("/api/worlds/:id/like", auth, (req,res)=>{
  const w=db.worlds.find(x=>x.id===req.params.id);if(!w)return res.status(404).json({error:"Mundo no encontrado."});
  w.likes=(w.likes||0)+1;saveDB();res.json({likes:w.likes});
});
app.post("/api/friends", auth, (req,res)=>{
  const name=clean(req.body.username,18), key=name.toLowerCase();
  if(!db.users[key] || key===req.user.username.toLowerCase())return res.status(404).json({error:"No se encontró ese jugador."});
  req.user.friends=req.user.friends||[];
  if(!req.user.friends.includes(key))req.user.friends.push(key);
  saveDB();res.json({friends:req.user.friends.map(k=>db.users[k]?.username).filter(Boolean)});
});
app.post("/api/report", auth, (req,res)=>{
  const target=clean(req.body.target,18), reason=clean(req.body.reason,180);
  if(!reason)return res.status(400).json({error:"Escribe el motivo del reporte."});
  db.reports.push({by:req.user.username,target,reason,at:Date.now(),status:"pending"});saveDB();res.json({ok:true,message:"Reporte recibido para revisión."});
});
app.post("/api/shop/buy", auth, (req,res)=>{
  const items={cap:{price:60,hat:"cap"},crown:{price:250,hat:"crown"},headphones:{price:120,hat:"headphones"},blue:{price:0,color:"#36a8ff"},red:{price:40,color:"#ff6b6b"},green:{price:40,color:"#42d392"},purple:{price:40,color:"#a78bfa"}};
  const item=items[req.body.item];if(!item)return res.status(400).json({error:"Artículo no disponible."});
  if(req.user.coins<item.price)return res.status(400).json({error:"No tienes monedas suficientes."});
  req.user.coins-=item.price;if(item.hat)req.user.hat=item.hat;if(item.color)req.user.color=item.color;
  saveDB();res.json({user:safeUser(req.user)});
});
function clamp(v,min,max){v=Number(v);return Number.isFinite(v)?Math.max(min,Math.min(max,v)):0;}
app.use((err,_req,res,_next)=>{console.error(err);res.status(500).json({error:"Error interno del servidor."});});

const badWords = ["insulto1","insulto2"]; // Sustituye/expande esta lista y añade moderación humana.
function moderate(text) {
  let out=clean(text,180);
  for(const word of badWords) out=out.replace(new RegExp(word,"gi"),"•••");
  if(/https?:\/\/|www\./i.test(out)) out="[enlace bloqueado]";
  return out;
}
io.use((socket,next)=>{
  const t=String(socket.handshake.auth?.token||"");
  const username=sessions.get(t);
  if(!username || !(db.users[username] || guestUsers.has(username)))return next(new Error("Sesión no válida. Vuelve a entrar como invitado."));
  socket.user=db.users[username] || guestUsers.get(username);next();
});
io.on("connection",socket=>{
  const user=socket.user;
  const p={id:socket.id,name:user.username,color:user.color,hat:user.hat,x:0,z:0,rot:0};
  online.set(socket.id,p);
  socket.emit("welcome",{id:socket.id,players:[...online.values()]});
  socket.broadcast.emit("player-joined",p);
  socket.on("move",data=>{
    const now=Date.now();if(now-(moveTimes.get(socket.id)||0)<40)return;moveTimes.set(socket.id,now);
    const x=clamp(data?.x,-95,95),z=clamp(data?.z,-95,95),rot=clamp(data?.rot,-1000,1000);
    p.x=x;p.z=z;p.rot=rot;socket.broadcast.emit("player-moved",p);
  });
  socket.on("chat",message=>{
    const now=Date.now();if(now-(chatTimes.get(socket.id)||0)<1200)return;chatTimes.set(socket.id,now);
    let text=moderate(message);if(!text)return;
    io.emit("chat",{name:user.username,text,at:now});
  });
  socket.on("collect-reward",()=>{
    user.coins=Math.min(999999,user.coins+5);user.xp+=5;
    if(user.xp>=100){user.xp-=100;user.level++;}
    saveDB();socket.emit("profile-update",safeUser(user));
  });
  socket.on("disconnect",()=>{online.delete(socket.id);moveTimes.delete(socket.id);chatTimes.delete(socket.id);io.emit("player-left",socket.id);});
});
server.listen(PORT,"0.0.0.0",()=>console.log(`ROBLOX WORLD listo en puerto ${PORT}`));
