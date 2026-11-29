const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "zynovateTaskManager_v1";
const PLAN_KEY = "zynovateWeeklyPlan_v1";
const todayISO = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const dateFromISO = s => { const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d); };
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const fmt = s => dateFromISO(s).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
const dayFmt = s => dateFromISO(s).toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"short"});
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const defaultPlan = [
  "Select a total of 3 Instagram videos (weekly target)",
  "Select a total of 3 Instagram videos (weekly target)",
  "Select a total of 3 Instagram videos (weekly target)",
  "Select a total of 3 Instagram videos (weekly target)",
  "Select a total of 3 Instagram videos (weekly target)",
  "Edit the selected Instagram videos",
  "Complete editing of the selected videos"
];
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");
let weeklyPlan = JSON.parse(localStorage.getItem(PLAN_KEY)||"null") || defaultPlan.slice();
let calendarMonth = new Date(); calendarMonth.setDate(1);
let selectedDate = todayISO();
let pendingSubmitDate = todayISO();
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(tasks));}
function savePlan(){localStorage.setItem(PLAN_KEY,JSON.stringify(weeklyPlan));}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2500);}
function statusOf(t){return t.status||"not-submitted";}
function statusBadge(status){const label=status==="completed"?"Completed":status==="pending"?"Pending":"Not submitted";return `<span class="status status-${status}">${label}</span>`;}
function taskRow(t,opts={}){const showCheck=opts.check??false;return `<div class="task-row" data-id="${t.id}">${showCheck?`<input class="task-check daily-check" type="checkbox" aria-label="Mark ${esc(t.title)} as complete" ${t.draftChecked?"checked":""}>`:""}<div class="task-main"><div class="task-title">${esc(t.title)}</div><div class="task-meta">${fmt(t.date)}${t.category?" · "+esc(t.category):""} · ${esc(t.priority||"Medium")} priority</div>${t.description?`<div class="task-meta">${esc(t.description)}</div>`:""}</div>${statusBadge(statusOf(t))}<div class="task-actions"><button class="mini-btn" data-edit="${t.id}">Edit</button><button class="mini-btn" data-delete="${t.id}">Delete</button></div></div>`;}
function empty(msg){return `<div class="empty-state">${msg}</div>`;}
function weekStart(d=new Date()){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x;}
function weekDates(){const s=weekStart();return Array.from({length:7},(_,i)=>{const d=new Date(s);d.setDate(s.getDate()+i);return iso(d);});}
function renderDashboard(){
 const total=tasks.length,completed=tasks.filter(t=>t.status==="completed").length,pending=tasks.filter(t=>t.status==="pending").length;
 const dates=weekDates(),weekTasks=tasks.filter(t=>dates.includes(t.date)),weekDone=weekTasks.filter(t=>t.status==="completed").length;
 $("statTotal").textContent=total;$("statCompleted").textContent=completed;$("statPending").textContent=pending;$("statProgress").textContent=(weekTasks.length?Math.round(weekDone/weekTasks.length*100):0)+"%";
 const today=todayISO(),tom=new Date();tom.setDate(tom.getDate()+1);const tomorrow=iso(tom);
 $("todayLabel").textContent=dayFmt(today);$("tomorrowLabel").textContent=dayFmt(tomorrow);
 $("todayTasks").innerHTML=tasks.filter(t=>t.date===today).map(t=>taskRow(t)).join("")||empty("No tasks planned for today.");
 $("tomorrowTasks").innerHTML=tasks.filter(t=>t.date===tomorrow).map(t=>taskRow(t)).join("")||empty("No tasks planned for tomorrow.");
 $("dashboardUpcoming").innerHTML=tasks.filter(t=>t.date>today).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4).map(t=>taskRow(t)).join("")||empty("No upcoming tasks yet.");
 $("weeklySummary").innerHTML=weeklyPlan.map((p,i)=>`<div class="weekly-line"><span class="weekly-dot"></span><div><strong>${["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"][i]}</strong><span>${esc(p||"No task planned")}</span></div></div>`).join("");
}
function renderTaskCollections(){
 const today=todayISO();
 $("upcomingList").innerHTML=tasks.filter(t=>t.date>today).sort((a,b)=>a.date.localeCompare(b.date)).map(t=>taskRow(t)).join("")||empty("No upcoming tasks. Create a task for a future date.");
 const filter=$("historyFilter").value;
 $("historyList").innerHTML=tasks.filter(t=>t.date<today || t.status!=="not-submitted").filter(t=>filter==="all"||t.status===filter).sort((a,b)=>b.date.localeCompare(a.date)).map(t=>taskRow(t)).join("")||empty("No matching task history yet.");
}
function renderCalendar(){
 const y=calendarMonth.getFullYear(),m=calendarMonth.getMonth();$("monthLabel").textContent=calendarMonth.toLocaleDateString("en-IN",{month:"long",year:"numeric"});
 const first=new Date(y,m,1),start=new Date(y,m,1-first.getDay()),today=todayISO();
 let out="";for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const s=iso(d),has=tasks.some(t=>t.date===s);out+=`<button class="day-cell ${d.getMonth()!==m?"muted":""} ${s===today?"today":""} ${s===selectedDate?"selected":""} ${has?"has-task":""}" data-date="${s}">${d.getDate()}</button>`;}
 $("calendarDays").innerHTML=out;renderSelectedDate();
}
function renderSelectedDate(){$("selectedDateTitle").textContent=dayFmt(selectedDate);$("selectedDateTasks").innerHTML=tasks.filter(t=>t.date===selectedDate).map(t=>taskRow(t)).join("")||empty("No tasks for this date.");}
function renderWeeklyEditor(){$("weeklyEditor").innerHTML=weeklyPlan.map((p,i)=>`<label class="plan-row"><span class="plan-day">${["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"][i]}</span><input data-plan-index="${i}" value="${esc(p)}" aria-label="${["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"][i]} plan"></label>`).join("");}
function renderAll(){renderDashboard();renderTaskCollections();renderCalendar();renderWeeklyEditor();}
function switchView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));const titles={dashboard:["Dashboard","Plan your work. Track your progress. Stay consistent."],create:["Create Task","Add and manage your work."],calendar:["Calendar","View tasks by date."],weekly:["Weekly Plan","Manage your recurring workflow."],upcoming:["Upcoming Tasks","Prepare for the days ahead."],history:["Task History","Review your previous work."]};$("pageTitle").textContent=titles[name][0];$("pageSubtitle").textContent=titles[name][1];$("sidebar").classList.remove("open");if(name==="create"&&!$("taskId").value)$("taskDate").value=todayISO();}
function resetForm(){ $("taskForm").reset();$("taskId").value="";$("taskDate").value=todayISO();$("taskFormHeading").textContent="Create New Task"; }
function openForm(task=null,date=null){resetForm();if(task){$("taskId").value=task.id;$("taskTitle").value=task.title;$("taskDescription").value=task.description||"";$("taskDate").value=task.date;$("taskPriority").value=task.priority||"Medium";$("taskCategory").value=task.category||"";$("taskFormHeading").textContent="Edit Task";}else if(date){$("taskDate").value=date;}switchView("create");window.scrollTo({top:0,behavior:"smooth"});}
$("taskForm").addEventListener("submit",e=>{e.preventDefault();const id=$("taskId").value;const data={id:id||String(Date.now()),title:$("taskTitle").value.trim(),description:$("taskDescription").value.trim(),date:$("taskDate").value,priority:$("taskPriority").value,category:$("taskCategory").value.trim(),status:id?(tasks.find(t=>t.id===id)?.status||"not-submitted"):"not-submitted"};if(!data.title||!data.date){toast("Please enter a task title and date.");return;}if(id){tasks=tasks.map(t=>t.id===id?data:t);toast("Task updated successfully.");}else{tasks.push(data);toast("New task created successfully.");}save();resetForm();switchView("dashboard");renderAll();});
$("cancelTask").addEventListener("click",()=>{resetForm();switchView("dashboard");});
document.addEventListener("click",e=>{
 const view=e.target.closest("[data-view]");if(view){switchView(view.dataset.view);return;}
 if(e.target.closest('[data-action="new-task"]')){openForm();return;}
 const edit=e.target.closest("[data-edit]");if(edit){const t=tasks.find(x=>x.id===edit.dataset.edit);if(t)openForm(t);return;}
 const del=e.target.closest("[data-delete]");if(del){const t=tasks.find(x=>x.id===del.dataset.delete);if(t&&confirm(`Delete "${t.title}"?`)){tasks=tasks.filter(x=>x.id!==t.id);save();renderAll();toast("Task deleted.");}return;}
 const date=e.target.closest("[data-date]");if(date){selectedDate=date.dataset.date;renderCalendar();}
});
$("prevMonth").addEventListener("click",()=>{calendarMonth.setMonth(calendarMonth.getMonth()-1);renderCalendar();});
$("nextMonth").addEventListener("click",()=>{calendarMonth.setMonth(calendarMonth.getMonth()+1);renderCalendar();});
$("addSelectedDate").addEventListener("click",()=>openForm(null,selectedDate));
$("saveWeeklyPlan").addEventListener("click",()=>{weeklyPlan=Array.from(document.querySelectorAll("[data-plan-index]"),el=>el.value.trim());savePlan();renderDashboard();toast("Weekly plan saved.");});
$("historyFilter").addEventListener("change",renderTaskCollections);
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.querySelectorAll('[data-action="new-task"]').forEach(b=>b.addEventListener("click",()=>openForm()));
// Daily submission is date-specific. Checkboxes are staged until the user submits.
function openDailySubmit(date){pendingSubmitDate=date;$("submitModal").classList.add("open");}
$("closeSubmit").addEventListener("click",()=>$("submitModal").classList.remove("open"));
$("confirmSubmit").addEventListener("click",()=>{const rows=[...document.querySelectorAll(".daily-check")];rows.forEach(box=>{const id=box.closest("[data-id]").dataset.id;const t=tasks.find(x=>x.id===id);if(t&&t.date===pendingSubmitDate)t.status=box.checked?"completed":"pending";});save();$("submitModal").classList.remove("open");renderAll();toast("Daily status submitted.");});
document.addEventListener("change",e=>{if(e.target.matches(".daily-check")){const id=e.target.closest("[data-id]").dataset.id;const t=tasks.find(x=>x.id===id);if(t)t.draftChecked=e.target.checked;}});
function updateHeader(){const d=new Date();$("currentDate").textContent=d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric",weekday:"short"});$("year").textContent=d.getFullYear();}
$("todayTasks").addEventListener("dblclick",()=>openDailySubmit(todayISO()));
// A visible submit action for today's list.
const submitButton=document.createElement("button");submitButton.className="btn btn-primary";submitButton.textContent="✓ Submit Daily Status";submitButton.style.marginTop="12px";submitButton.addEventListener("click",()=>{const today=todayISO();const boxes=[...$("todayTasks").querySelectorAll(".daily-check")];if(!boxes.length){toast("No tasks to submit for today.");return;}openDailySubmit(today);});$("todayTasks").after(submitButton);
function addChecksForToday(){const container=$("todayTasks");const observer=new MutationObserver(()=>{container.querySelectorAll(".task-row").forEach(row=>{if(!row.querySelector(".daily-check")){const input=document.createElement("input");input.type="checkbox";input.className="task-check daily-check";input.setAttribute("aria-label","Mark task complete");const main=row.querySelector(".task-main");row.insertBefore(input,main);const t=tasks.find(x=>x.id===row.dataset.id);if(t)input.checked=!!t.draftChecked;}});});observer.observe(container,{childList:true,subtree:true});}
addChecksForToday();
updateHeader();$("taskDate").value=todayISO();renderAll();
