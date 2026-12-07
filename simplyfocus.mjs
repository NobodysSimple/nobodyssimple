import { moveFocusToLifestyle, writeFocusBoard } from './lifestyle-storage.mjs';

const tracks = [
  ["rain", "Rain", "Soft, close rainfall", "simplyfocus-rain.mp3"],
  ["fire", "Fire", "Warm crackles and low embers", "simplyfocus-fire.mp3"],
  ["wind", "Wind", "Slow air moving through open space", "simplyfocus-wind.mp3"],
  ["ocean", "Ocean waves", "Long waves with a gentle surf", "simplyfocus-ocean.mp3"],
  ["bowl", "Singing bowl", "A spacious, resonant bowl tone", "simplyfocus-bowl.mp3"],
  ["pink", "Soft noise", "A smoother masking layer than white noise", "simplyfocus-pink.mp3"],
  ["trees", "Rain on trees", "Rain softened by leaves and branches", "simplyfocus-trees.mp3"],
  ["lofi", "Original lo-fi", "Nobody’s Simple lo-fi radio", "simplyfocus-lofi.mp3"],
  ["focus", "Original focus", "Nobody’s Simple focus radio", "simplyfocus-focus.mp3"],
];
const presets = {
  "Rain on the window": { rain: 34, trees: 15, pink: 4, fire: 0, wind: 0, ocean: 0, bowl: 0, lofi: 0, focus: 0 },
  "Quiet fireside": { fire: 31, bowl: 8, rain: 0, trees: 0, pink: 0, wind: 0, ocean: 0, lofi: 0, focus: 0 },
  "Open coast": { ocean: 34, wind: 13, rain: 0, trees: 0, pink: 0, fire: 0, bowl: 0, lofi: 0, focus: 0 },
  "Soft focus": { rain: 12, pink: 10, lofi: 15, focus: 0, fire: 0, wind: 0, ocean: 0, bowl: 0, trees: 0 },
  "Deep focus": { focus: 18, rain: 8, pink: 7, lofi: 0, fire: 0, wind: 0, ocean: 0, bowl: 0, trees: 0 },
  "Silence": { rain: 0, fire: 0, wind: 0, ocean: 0, bowl: 0, pink: 0, trees: 0, lofi: 0, focus: 0 },
};
const recipeKey = "ns-simplyfocus-recipe-v2";
const $ = (selector, root = document) => root.querySelector(selector);
const el = (tag, className = "", text = "") => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
const formatTime = (seconds) => `${String(Math.floor(Math.max(0, seconds) / 60)).padStart(2, "0")}:${String(Math.max(0, seconds) % 60).padStart(2, "0")}`;
const soundAllowed = () => !window.nsAccountPreferences?.lowStim && window.nsAccountPreferences?.sound !== false;

export function renderSimplyFocus(root,{embedded=false,taskHost=null,finishedHost=null,breathingTrigger=null}={}) {
  root._nsSimplyFocusCleanup?.();
  root.innerHTML = `<div class="wrap simplyfocus-page">
    <section class="page-intro focus-intro"><p class="eyebrow">A sound space · SimplyFocus</p><h1>Make a little room for focus.</h1><p class="lead">Blend carefully made ambient loops with the original Nobody’s Simple radio tracks. Start with one layer, add another if you like, and stop whenever you want.</p></section>
    <section class="focus-mixer" aria-labelledby="focus-mixer-title"><div class="focus-mixer-head"><div><p class="eyebrow">Your soundscape</p><h2 id="focus-mixer-title">Turn each sound up or down.</h2></div><label class="focus-master">Master volume <output id="focus-master-output">35%</output><input id="focus-master" type="range" min="0" max="100" value="35" aria-label="Master volume"></label></div><div id="focus-tracks" class="focus-tracks"></div><div class="focus-presets"><span class="eyebrow">Start with a mix</span><div id="focus-preset-buttons" class="choice-cloud"></div></div><div class="focus-actions"><button class="button" id="focus-play" type="button">Start soundscape</button><button class="button subtle-button" id="focus-stop" type="button">Stop all</button><button class="button subtle-button" id="focus-save" type="button">Save my mix on this device</button><button class="button subtle-button" id="focus-load" type="button" hidden>Load saved mix</button></div><p id="focus-status" class="interactive-status" aria-live="polite">Nothing plays until you press Start. Your mix stays on this device if you choose Save.</p></section>
    <section class="timed-breathing-card" aria-labelledby="timed-breathing-title"><div class="timed-breathing-top"><div class="timed-breathing-title"><span class="breathing-mark" aria-hidden="true">✦</span><div><p class="eyebrow">Breathe alongside the sound</p><h2 id="timed-breathing-title">A steady box to return to.</h2><p>Keep your soundscape running underneath a calm 4–4–4–4 rhythm: inhale, hold, exhale, hold.</p></div></div><div class="breathing-duration" role="group" aria-label="Breathing session length"><button type="button" data-breath-minutes="2" aria-pressed="false">2 min</button><button type="button" data-breath-minutes="5" aria-pressed="true">5 min</button><button type="button" data-breath-minutes="10" aria-pressed="false">10 min</button></div></div><div class="box-breathing-panel"><div class="breathing-visual"><div class="breath-orb-shell"><div class="breath-orb" id="focus-breath-orb" aria-live="polite">Ready</div></div><p id="focus-breath-phase" class="breath-phase">Four gentle 4-second stages. Let each change happen slowly.</p></div><aside class="breathing-control-panel"><div class="breathing-countdown"><span>Session time left</span><strong id="focus-breath-countdown">05:00</strong></div><div class="box-breathing-steps" aria-label="Box breathing stages"><div class="box-breathing-step is-inhale"><span>01</span><strong>Inhale</strong><small>4 seconds</small></div><div class="box-breathing-step is-hold"><span>02</span><strong>Hold</strong><small>4 seconds</small></div><div class="box-breathing-step is-exhale"><span>03</span><strong>Exhale</strong><small>4 seconds</small></div><div class="box-breathing-step is-hold"><span>04</span><strong>Hold</strong><small>4 seconds</small></div></div><div class="breathing-actions"><button class="button" id="focus-breath-start" type="button">Start breathing</button><button class="button subtle-button" id="focus-breath-reset" type="button">Reset</button></div></aside></div><p id="focus-breath-status" class="interactive-status" aria-live="polite">Breathe naturally. There is no need to force a deep breath or continue if it feels uncomfortable.</p></section>
    <section class="pomodoro-card phase-work" aria-labelledby="pomodoro-title"><div class="pomodoro-head"><div><p class="eyebrow">Focus gently</p><h2 id="pomodoro-title">Pomodoro focus board</h2><p>Choose a focus period, then keep the work in small, visible pieces.</p></div><div class="pomodoro-modes" role="group" aria-label="Timer mode"><button type="button" data-pomodoro-mode="work" aria-pressed="true">Work <span>25 min</span></button><button type="button" data-pomodoro-mode="short" aria-pressed="false">Short break <span>5 min</span></button><button type="button" data-pomodoro-mode="long" aria-pressed="false">Long break <span>15 min</span></button></div></div><div class="pomodoro-main"><div class="pomodoro-clock" aria-live="off"><span id="pomodoro-mode-label">FOCUS</span><strong id="pomodoro-display">25:00</strong><span id="pomodoro-status" role="status">Ready when you are.</span></div><div class="pomodoro-actions"><button class="button" id="pomodoro-start" type="button">Start timer</button><button class="button subtle-button" id="pomodoro-reset" type="button">Reset</button></div><button class="pomodoro-notification-button" id="pomodoro-notifications" type="button">Enable device notifications</button></div><div class="pomodoro-tasks"><div class="pomodoro-task-head"><div><p class="eyebrow">Your tasks</p><h3>What are you working on?</h3></div><button class="chip" id="pomodoro-clear-tasks" type="button">Clear all tasks</button></div><form id="pomodoro-task-form" class="pomodoro-task-form"><label class="field">Task<input id="pomodoro-task-title" required maxlength="120" placeholder="e.g. Draft the introduction"></label><label class="field">Notes <span class="fine">optional</span><textarea id="pomodoro-task-notes" rows="2" maxlength="500" placeholder="A useful detail or first step"></textarea></label><div class="pomodoro-task-options"><label class="field">Project<select id="pomodoro-task-project"></select></label><label class="field">Estimated Pomodoros<select id="pomodoro-task-estimate"></select></label><button class="button" type="submit">Add task</button></div></form><form id="pomodoro-project-form" class="pomodoro-project-form"><label class="field">New project<input id="pomodoro-project-name" maxlength="60" placeholder="e.g. Dissertation"></label><button class="button secondary" type="submit">Add project</button></form><div id="pomodoro-task-list" class="pomodoro-task-list" aria-live="polite"></div></div></section>
    <section class="focus-note"><h2>A quiet note on sound</h2><p>There is no ideal focus mix. Some days call for silence; some days call for a little movement or repetition. Keep the volume comfortable, and leave out any sound that feels like too much.</p><a href="#tools">Explore other interactive activities →</a></section>
  </div>`;

  if(embedded){
    const page=$(".simplyfocus-page",root);
    page.classList.add('is-embedded');
    const heading=$(".focus-intro h1",root);
    if(heading){const title=document.createElement('h2');title.textContent='Make room for focus';heading.replaceWith(title);}
    const intro=$(".focus-intro .eyebrow",root);
    if(intro)intro.textContent='SimplyFocus · Inside Lifestyle';
  }
  // Put the working session before its optional supporting environments.
  const studio = $(".simplyfocus-page",root);
  const intro = $(".focus-intro",root);
  const session = $(".pomodoro-card",root);
  const sound = $(".focus-mixer",root);
  const breathe = $(".timed-breathing-card",root);
  if(studio&&intro&&session&&sound&&breathe){
    intro.after(session);
    session.after(sound);
    sound.after(breathe);
    const description=$(".focus-intro .lead",root);
    if(description)description.textContent="Start with a work session and one task. Add a soundscape or breathing break when it helps.";
    const quick=document.createElement("nav");
    quick.className="focus-quick-links";
    quick.setAttribute("aria-label","Focus tools");
    quick.innerHTML='<button type="button" data-focus-jump="timer">◷ Timer & tasks</button><button type="button" data-focus-jump="sound">♫ Soundscape</button><button type="button" data-focus-jump="breathing">✦ Breathing break</button>';
    intro.after(quick);
    quick.addEventListener("click",event=>{
      const control=event.target.closest("button[data-focus-jump]");
      if(!control)return;
      const target=({timer:session,sound,breathing:breathe})[control.dataset.focusJump];
      if(target)target.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
    });
  }

  const mixer = $(".focus-mixer", root);
  const breathing = $(".timed-breathing-card", root);
  const pomodoro = $(".pomodoro-card", root);
  const values = {};
  const outputs = {};
  const audioByTrack = {};
  const trackHost = $("#focus-tracks", root);
  const masterSlider = $("#focus-master", root);
  const masterOutput = $("#focus-master-output", root);
  const gainScale = { lofi: .36, focus: .36, pink: .42, bowl: .38, rain: .52, fire: .52, wind: .48, ocean: .52, trees: .5 };
  let playing = false;

  tracks.forEach(([id, name, detail, source]) => {
    const row = el("label", "focus-track"); row.dataset.track = id;
    const badge = el("span", "focus-track-icon", iconFor(id)); badge.setAttribute("aria-hidden", "true");
    const copy = el("span", "focus-track-copy"); copy.append(el("b", "", name), el("small", "", detail));
    const input = document.createElement("input"); input.type = "range"; input.min = "0"; input.max = "100";
    input.value = id === "rain" ? "24" : id === "trees" ? "12" : 0; input.setAttribute("aria-label", name + " volume");
    const output = el("output", "focus-track-value", input.value + "%");
    values[id] = Number(input.value); outputs[id] = output;
    const audio = new Audio(source); audio.loop = true; audio.preload = "metadata"; audio.volume = 0; audioByTrack[id] = audio;
    input.addEventListener("input", () => {
      values[id] = Number(input.value);
      output.textContent = input.value + "%";
      setTrackVolume(id);
      // Each layer owns its own audio element. Start or pause that layer immediately
      // while the rest of the mix keeps playing.
      if (playing && values[id] > 0 && audio.paused) audio.play().catch(() => {});
      if (playing && values[id] === 0) audio.pause();
    });
    row.append(badge, copy, input, output); trackHost.append(row);
  });
  const setTrackVolume = (id) => { const audio = audioByTrack[id]; if (!audio) return; audio.volume = Math.min(1, (values[id] / 100) * (Number(masterSlider.value) / 100) * gainScale[id]); };
  const setAllVolumes = () => tracks.forEach(([id]) => setTrackVolume(id));
  const setStatus = (message) => { const status = $("#focus-status", root); if (status) status.textContent = message; };
  const readSaved = () => { try { return JSON.parse(localStorage.getItem(recipeKey) || "null"); } catch { return null; } };
  const applyRecipe = (recipe, master = Number(masterSlider.value)) => {
    tracks.forEach(([id]) => { const value = Number(recipe?.[id]) || 0; values[id] = value; const input = trackHost.querySelector(`[data-track="${id}"] input`); input.value = String(value); outputs[id].textContent = value + "%"; });
    masterSlider.value = String(master); masterOutput.textContent = master + "%"; setAllVolumes(); setStatus("Mix updated. Press Start to listen, or adjust any layer.");
  };
  Object.entries(presets).forEach(([name, recipe]) => { const preset = el("button", "chip", name); preset.type = "button"; preset.addEventListener("click", () => applyRecipe(recipe)); $("#focus-preset-buttons", root).append(preset); });
  masterSlider.addEventListener("input", () => { masterOutput.textContent = masterSlider.value + "%"; setAllVolumes(); });
  const savedRecipe = readSaved(); if (savedRecipe) $("#focus-load", root).hidden = false;
  $("#focus-save", root).addEventListener("click", () => { localStorage.setItem(recipeKey, JSON.stringify({ values, master: Number(masterSlider.value) })); $("#focus-load", root).hidden = false; setStatus("Your mix has been saved on this device."); });
  $("#focus-load", root).addEventListener("click", () => { const recipe = readSaved(); if (recipe) applyRecipe(recipe.values, recipe.master); });
  const pauseAudio = () => { Object.values(audioByTrack).forEach((audio) => audio.pause()); };
  const stopAudio = () => { pauseAudio(); Object.values(audioByTrack).forEach((audio) => { audio.currentTime = 0; }); playing = false; $("#focus-play", root).textContent = "Start soundscape"; };
  const startAudio = async () => {
    if (!soundAllowed()) { setStatus("Sound is switched off in Account → Appearance. Enable optional sounds there to play a soundscape."); return; }
    setAllVolumes();
    const selected = tracks.map(([id]) => audioByTrack[id]).filter((audio, index) => values[tracks[index][0]] > 0);
    const results = await Promise.allSettled(selected.map((audio) => audio.play()));
    if (results.length === 0 || results.some((result) => result.status === "fulfilled")) {
      playing = true;
      $("#focus-play", root).textContent = "Pause soundscape";
      setStatus("Playing your mix. Use the sliders to add or remove layers at any time.");
    } else setStatus("Audio could not start. Check your browser's sound settings and try again.");
  };
  $("#focus-play", root).addEventListener("click", () => { if (playing) { pauseAudio(); playing = false; $("#focus-play", root).textContent = "Resume soundscape"; setStatus("Paused. Your mix is still here; press Resume when ready."); } else startAudio(); });
  $("#focus-stop", root).addEventListener("click", () => { stopAudio(); setStatus("All sounds stopped. Your slider settings are still here."); });

  const uiSounds = { bell: new Audio("simplyfocus-pomodoro-bell.mp3"), tick: new Audio("simplyfocus-task-tick.mp3") };
  Object.values(uiSounds).forEach((audio) => { audio.preload = "auto"; });
  const playUiSound = (name) => { if (!soundAllowed()) return; const audio = uiSounds[name]; if (!audio) return; audio.currentTime = 0; audio.play().catch(() => {}); };
  const notifyDevice = (title, body) => { if (typeof navigator.vibrate === "function") navigator.vibrate([120, 70, 150]); if ("Notification" in window && Notification.permission === "granted") new Notification(title, { body, icon: "icon-192.png" }); };

  const pomodoroModes = { work: { label: "FOCUS", title: "Work period", seconds: 25 * 60 }, short: { label: "SHORT BREAK", title: "Short break", seconds: 5 * 60 }, long: { label: "LONG BREAK", title: "Long break", seconds: 15 * 60 } };
  let pomodoroMode = "work", pomodoroSeconds = pomodoroModes.work.seconds, pomodoroTimer = null;
  const pomodoroDisplay = $("#pomodoro-display", pomodoro), pomodoroStatus = $("#pomodoro-status", pomodoro), pomodoroStart = $("#pomodoro-start", pomodoro), pomodoroModeLabel = $("#pomodoro-mode-label", pomodoro);
  const renderPomodoro = () => { pomodoroDisplay.textContent = formatTime(pomodoroSeconds); };
  const stopPomodoro = () => { clearInterval(pomodoroTimer); pomodoroTimer = null; };
  const finishPomodoro = () => { const mode = pomodoroModes[pomodoroMode]; stopPomodoro(); pomodoroSeconds = 0; renderPomodoro(); pomodoroStart.textContent = "Start again"; pomodoroStatus.textContent = `${mode.title} complete. Choose what fits next.`; playUiSound("bell"); notifyDevice(`${mode.title} complete`, pomodoroMode === "work" ? "Your focus period has ended. A break is ready when you are." : "Your break has ended. Work is ready when you are."); };
  const updateMode = (mode) => { stopPomodoro(); pomodoroMode = mode; pomodoroSeconds = pomodoroModes[mode].seconds; pomodoro.className = `pomodoro-card phase-${mode}`; pomodoroModeLabel.textContent = pomodoroModes[mode].label; pomodoro.querySelectorAll("[data-pomodoro-mode]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.pomodoroMode === mode))); renderPomodoro(); pomodoroStart.textContent = "Start timer"; pomodoroStatus.textContent = mode === "work" ? "Ready when you are." : "A small pause is still part of the work."; };
  pomodoro.querySelectorAll("[data-pomodoro-mode]").forEach((button) => button.addEventListener("click", () => updateMode(button.dataset.pomodoroMode)));
  pomodoroStart.addEventListener("click", () => { if (pomodoroTimer) { stopPomodoro(); pomodoroStart.textContent = "Resume timer"; pomodoroStatus.textContent = "Paused. Resume whenever you are ready."; return; } if (!pomodoroSeconds) pomodoroSeconds = pomodoroModes[pomodoroMode].seconds; pomodoroTimer = setInterval(() => { pomodoroSeconds -= 1; renderPomodoro(); if (pomodoroSeconds <= 0) finishPomodoro(); }, 1000); pomodoroStart.textContent = "Pause timer"; pomodoroStatus.textContent = "Timer running. Keep the next few minutes small and manageable."; });
  $("#pomodoro-reset", pomodoro).addEventListener("click", () => updateMode(pomodoroMode));
  const notificationButton = $("#pomodoro-notifications", pomodoro);
  const refreshNotificationButton = () => { if (!("Notification" in window)) { notificationButton.hidden = true; return; } if (Notification.permission === "granted") { notificationButton.textContent = "Device notifications enabled"; notificationButton.disabled = true; } else if (Notification.permission === "denied") notificationButton.textContent = "Notifications are blocked in this browser"; };
  refreshNotificationButton();
  notificationButton.addEventListener("click", async () => { if (!("Notification" in window)) return; const permission = await Notification.requestPermission(); refreshNotificationButton(); pomodoroStatus.textContent = permission === "granted" ? "Device notifications are ready for timer completions." : "The timer will still show and sound on this page."; });

  const taskBoard = $('.pomodoro-tasks',pomodoro);
  if(taskHost){taskHost.append(taskBoard);const h=taskBoard.querySelector('h3');if(h)h.textContent='Focus tasks';root.querySelector('.focus-quick-links')?.remove();root.querySelector('.focus-intro')?.remove();}
  const taskStorageKey = "ns-simplyfocus-tasks-v1"; let tasks = [], projects = ["Personal"];
  const taskList = $("#pomodoro-task-list", taskBoard), projectSelect = $("#pomodoro-task-project", taskBoard), estimateSelect = $("#pomodoro-task-estimate", taskBoard);
  for (let i = 1; i <= 8; i += 1) { const option = document.createElement("option"); option.value = String(i); option.textContent = `${i} Pomodoro${i === 1 ? "" : "s"}`; estimateSelect.append(option); }
  let writingTasks=false;
  const saveTasks = () => {writingTasks=true;try{writeFocusBoard({tasks,projects});}finally{writingTasks=false;}};
  const loadTasks = () => { try { const saved = JSON.parse(localStorage.getItem(taskStorageKey) || "null"); tasks = Array.isArray(saved?.tasks) ? saved.tasks : []; projects = Array.isArray(saved?.projects) && saved.projects.length ? saved.projects : ["Personal"]; } catch { tasks = []; projects = ["Personal"]; } };
  const renderProjects = () => { projectSelect.replaceChildren(); projects.forEach((project) => { const option = document.createElement("option"); option.value = project; option.textContent = project; projectSelect.append(option); }); };
  const moveTask = (task, direction) => { const indexes = tasks.map((item, index) => item.project === task.project ? index : -1).filter((index) => index >= 0); const position = indexes.indexOf(tasks.indexOf(task)); const target = indexes[position + direction]; if (target === undefined) return; [tasks[tasks.indexOf(task)], tasks[target]] = [tasks[target], tasks[tasks.indexOf(task)]]; saveTasks(); renderTasks(); };
  const renderTasks = () => { taskList.replaceChildren(); if(finishedHost)finishedHost.replaceChildren(); if (!tasks.length || (finishedHost && !tasks.some(t=>!t.done))) { taskList.append(el("p", "pomodoro-empty", "No active focus tasks.")); } if(!tasks.length)return; projects.forEach((project) => { const projectTasks = tasks.filter((task) => task.project === project); if (!projectTasks.length) return; const group = el("section", "pomodoro-project"); group.append(el("h4", "", project)); projectTasks.forEach((task) => { const card = el("article", `pomodoro-task${task.done ? " is-done" : ""}`); const check = document.createElement("input"); check.type = "checkbox"; check.checked = Boolean(task.done); check.setAttribute("aria-label", `Finish ${task.title}`); check.addEventListener("change", () => { task.done = check.checked; if (task.done) playUiSound("tick"); saveTasks(); renderTasks(); }); const copy = el("div", "pomodoro-task-copy"); copy.append(el("strong", "", task.title)); if (task.notes) copy.append(el("p", "", task.notes)); copy.append(el("small", "", `${task.estimate} Pomodoro${task.estimate === 1 ? "" : "s"}`)); const controls = el("div", "pomodoro-task-controls"); const up = el("button", "chip", "↑"); up.type = "button"; up.title = "Move task up"; up.disabled = tasks.indexOf(task) === tasks.findIndex((item) => item.project === task.project); up.addEventListener("click", () => moveTask(task, -1)); const down = el("button", "chip", "↓"); down.type = "button"; down.title = "Move task down"; const sameProject = tasks.filter((item) => item.project === task.project); down.disabled = sameProject[sameProject.length - 1] === task; down.addEventListener("click", () => moveTask(task, 1)); const toLifestyle = el("button", "chip", "Move to calendar"); toLifestyle.type = "button"; toLifestyle.title = `Move ${task.title} to the Lifestyle calendar`; toLifestyle.addEventListener("click", () => { if (!moveFocusToLifestyle(task.id)) return; loadTasks(); renderProjects(); renderTasks(); pomodoroStatus.textContent = "Task moved to Lifestyle and today’s calendar."; }); const edit = el("button","chip","Edit");edit.type="button";edit.setAttribute("aria-label","Edit "+task.title);edit.addEventListener("click",()=>{
    const existing=card.querySelector(".life-focus-task-editor");if(existing){existing.remove();return;}
    const form=el("form","life-focus-task-editor");const field=(label,control)=>{const wrap=el("label","field",label);wrap.append(control);form.append(wrap);return control;};
    const title=field("Task",document.createElement("input"));title.required=true;title.maxLength=120;title.value=task.title;
    const notes=field("Notes",document.createElement("textarea"));notes.maxLength=500;notes.rows=2;notes.value=task.notes||"";
    const project=field("Project",document.createElement("select"));projects.forEach(name=>{const option=el("option","",name);option.value=name;project.append(option);});project.value=task.project;
    const estimate=field("Estimated Pomodoros",document.createElement("select"));for(let n=1;n<=8;n++){const option=el("option","",String(n));option.value=String(n);estimate.append(option);}estimate.value=String(task.estimate||1);
    const actions=el("div","life-focus-editor-actions");const save=el("button","button","Save changes");save.type="submit";const cancel=el("button","chip","Cancel");cancel.type="button";cancel.addEventListener("click",()=>{form.remove();edit.focus();});actions.append(save,cancel);form.append(actions);card.append(form);
    form.addEventListener("submit",ev=>{ev.preventDefault();if(!title.value.trim())return;task.title=title.value.trim();task.notes=notes.value.trim();task.project=project.value||task.project;task.estimate=Number(estimate.value)||1;saveTasks();renderTasks();});title.focus();
   });const remove = el("button", "chip pomodoro-task-delete", "Delete"); remove.type = "button"; remove.title = `Delete ${task.title}`; remove.addEventListener("click", () => { if(!window.confirm('Delete this focus task?'))return; tasks = tasks.filter((item) => item !== task); saveTasks(); renderTasks(); }); controls.append(edit, up, down, toLifestyle, remove); card.append(check, copy, controls); if(finishedHost&&task.done){finishedHost.append(card);}else{group.append(card);} }); if(group.querySelector('.pomodoro-task'))taskList.append(group); }); };
  $("#pomodoro-task-form", taskBoard).addEventListener("submit", (event) => { event.preventDefault(); const title = $("#pomodoro-task-title", taskBoard).value.trim(); if (!title) return; tasks.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, title, notes: $("#pomodoro-task-notes", taskBoard).value.trim(), estimate: Number($("#pomodoro-task-estimate", taskBoard).value), project: projectSelect.value || projects[0], done: false }); saveTasks(); event.target.reset(); renderTasks(); });
  $("#pomodoro-project-form", taskBoard).addEventListener("submit", (event) => { event.preventDefault(); const input = $("#pomodoro-project-name", taskBoard); const name = input.value.trim(); if (!name || projects.includes(name)) return; projects.push(name); saveTasks(); renderProjects(); projectSelect.value = name; input.value = ""; renderTasks(); });
  $("#pomodoro-clear-tasks", taskBoard).addEventListener("click", () => { if (!tasks.length || !window.confirm("Clear all Pomodoro tasks?")) return; tasks = []; saveTasks(); renderTasks(); }); loadTasks(); renderProjects(); renderTasks();
  const refreshFocusTasks=()=>{if(writingTasks)return;loadTasks();renderProjects();renderTasks();};
  const focusStorageChanged=ev=>{if(ev.key===taskStorageKey)refreshFocusTasks();};
  window.addEventListener('ns:focus-tasks',refreshFocusTasks);window.addEventListener('storage',focusStorageChanged);

  const breathOrb = $("#focus-breath-orb", root), breathPhase = $("#focus-breath-phase", root), breathCountdown = $("#focus-breath-countdown", root), breathStart = $("#focus-breath-start", root), breathStatus = $("#focus-breath-status", root);
  const breathStages = [
    ["Inhale", "Breathe in slowly", "is-inhale"],
    ["Hold", "Stay softly still", "is-hold"],
    ["Exhale", "Let the breath out", "is-exhale"],
    ["Hold", "Rest before the next breath", "is-hold"],
  ];
  const boxStageSeconds = 4;
  const boxCycleSeconds = boxStageSeconds * breathStages.length;
  let breathTotal = 5 * 60, breathRemaining = breathTotal, breathTimer = null, breathStartedAt = 0, breathStartRemaining = breathRemaining;
  const setBreathDuration = (minutes) => { breathTotal = Number(minutes) * 60; breathRemaining = breathTotal; breathCountdown.textContent = formatTime(breathRemaining); breathing.querySelectorAll("[data-breath-minutes]").forEach((button) => button.setAttribute("aria-pressed", String(Number(button.dataset.breathMinutes) === Number(minutes)))); };
  const updateBreathVisual = () => {
    const elapsed = Math.max(0, Date.now() - breathStartedAt);
    const stageIndex = Math.floor((elapsed / 1000 % boxCycleSeconds) / boxStageSeconds);
    const stage = breathStages[stageIndex];
    breathOrb.classList.add("breathing");
    breathOrb.textContent = stage[0];
    breathPhase.textContent = `${stage[1]} · ${boxStageSeconds} seconds`;
    breathing.querySelectorAll(".box-breathing-step").forEach((step, index) => step.classList.toggle("is-active", index === stageIndex));
  };
  const stopBreathing = (message = "Paused. Your breathing can stay as it is.") => { if (breathTimer) { clearInterval(breathTimer); breathTimer = null; const elapsed = Math.floor((Date.now() - breathStartedAt) / 1000); breathRemaining = Math.max(0, breathStartRemaining - elapsed); } breathOrb.classList.remove("breathing"); breathOrb.textContent = "Paused"; breathPhase.textContent = message; breathing.querySelectorAll(".box-breathing-step").forEach((step) => step.classList.remove("is-active")); breathStart.textContent = "Resume breathing"; };
  const completeBreathing = () => { if (breathTimer) clearInterval(breathTimer); breathTimer = null; breathRemaining = 0; breathCountdown.textContent = "00:00"; breathOrb.classList.remove("breathing"); breathOrb.textContent = "Complete"; breathPhase.textContent = "Session finished. Take a moment before choosing what is next."; breathing.querySelectorAll(".box-breathing-step").forEach((step) => step.classList.remove("is-active")); breathStart.textContent = "Start again"; breathStatus.textContent = "Your box breathing session is complete."; playUiSound("bell"); };
  const tickBreathing = () => { const elapsed = Math.floor((Date.now() - breathStartedAt) / 1000); breathRemaining = Math.max(0, breathStartRemaining - elapsed); breathCountdown.textContent = formatTime(breathRemaining); if (breathRemaining <= 0) completeBreathing(); else updateBreathVisual(); };
  breathing.querySelectorAll("[data-breath-minutes]").forEach((button) => button.addEventListener("click", () => { if (breathTimer) stopBreathing(); setBreathDuration(button.dataset.breathMinutes); breathOrb.textContent = "Ready"; breathPhase.textContent = "Four gentle 4-second stages. Let each change happen slowly."; breathStart.textContent = "Start breathing"; breathStatus.textContent = "Breathe naturally. There is no need to force a deep breath or continue if it feels uncomfortable."; }));
  breathStart.addEventListener("click", () => { if (breathTimer) { stopBreathing(); breathStatus.textContent = "Pacer paused. Your soundscape can continue underneath."; return; } if (!breathRemaining) breathRemaining = breathTotal; breathStartedAt = Date.now(); breathStartRemaining = breathRemaining; breathTimer = setInterval(tickBreathing, 200); breathStart.textContent = "Pause breathing"; breathStatus.textContent = "Box breathing is running gently: 4 in, 4 hold, 4 out, 4 hold."; tickBreathing(); });
  $("#focus-breath-reset", root).addEventListener("click", () => { if (breathTimer) clearInterval(breathTimer); breathTimer = null; breathRemaining = breathTotal; breathCountdown.textContent = formatTime(breathRemaining); breathOrb.classList.remove("breathing"); breathOrb.textContent = "Ready"; breathPhase.textContent = "Four gentle 4-second stages. Let each change happen slowly."; breathing.querySelectorAll(".box-breathing-step").forEach((step) => step.classList.remove("is-active")); breathStart.textContent = "Start breathing"; breathStatus.textContent = "Breathe naturally. There is no need to force a deep breath or continue if it feels uncomfortable."; });

  let breathDialog=null;
  if(breathingTrigger){
    breathDialog=document.createElement('dialog');breathDialog.className='life-breath-dialog';breathDialog.setAttribute('aria-label','Breathe and calm before you focus');
    const close=el('button','life-breath-close','×');close.type='button';close.setAttribute('aria-label','Close breathing exercise');
    breathDialog.append(close,breathing);root.append(breathDialog);
    breathingTrigger.addEventListener('click',()=>{if(!breathDialog.open)breathDialog.showModal();});
    close.addEventListener('click',()=>breathDialog.close());
    breathDialog.addEventListener('click',ev=>{if(ev.target===breathDialog)breathDialog.close();});
    breathDialog.addEventListener('close',()=>{if(breathTimer)stopBreathing();if(breathingTrigger.isConnected)breathingTrigger.focus({preventScroll:true});});
  }
  let cleaned=false;
  const cleanup = () => {
    if(cleaned)return;
    cleaned=true;
    if(breathDialog?.open)breathDialog.close();
    pauseAudio(); playing=false;
    if(pomodoroTimer)clearInterval(pomodoroTimer);
    if(breathTimer)clearInterval(breathTimer);
    window.removeEventListener('ns:preferences',preferenceHandler);
    window.removeEventListener('ns:focus-tasks',refreshFocusTasks);window.removeEventListener('storage',focusStorageChanged);
    window.removeEventListener('hashchange',cleanup);
    Object.values(uiSounds).forEach(audio=>audio.pause());
  };
  const preferenceHandler = (event) => {
    if(event.detail?.lowStim || event.detail?.sound===false){
      stopAudio();
      if(breathTimer)stopBreathing('Sound has been stopped by your Account preference. Your breathing can continue when you are ready.');
    }
  };
  window.addEventListener('ns:preferences',preferenceHandler);
  window.addEventListener('hashchange',cleanup,{once:true});
  root._nsSimplyFocusCleanup=cleanup;
  return cleanup;
}

function iconFor(id) { return ({ rain: "☂", fire: "♨", wind: "↝", ocean: "≈", bowl: "◉", pink: "∿", trees: "❋", lofi: "♫", focus: "◌" })[id] || "♪"; }
