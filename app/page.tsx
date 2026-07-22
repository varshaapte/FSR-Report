"use client";

import { useMemo, useState } from "react";

type Task = { id: number; text: string; status?: string };
type Group = { id: number; name: string; tasks: Task[] };

const icons: Record<string, string> = {
  Dashboard: "▦", Projects: "▣", "Daily Reports": "▤", "Consolidated Log": "☷", "Team & Stakeholders": "♙",
};

const initialDone: Group[] = [
  { id: 2, name: "HP Control Valve", tasks: [
    { id: 3, text: "Installed spring assemblies.", status: "Completed" },
    { id: 4, text: "Set spring height to specification.", status: "Completed" },
  ]},
];

const initialCurrent: Group[] = [
  { id: 10, name: "Turbine", tasks: [
    { id: 11, text: "Installed MISC piping.", status: "Completed" },
    { id: 12, text: "Torqued LP steam line.", status: "Completed" },
    { id: 13, text: "Alignment sweep underway.", status: "In progress" },
  ]},
];

const initialPlanned: Group[] = [
  { id: 3, name: "Turbine", tasks: [
    { id: 5, text: "Install LP crossover pipe — final." },
    { id: 6, text: "Install inlet gland vent pipe." },
    { id: 7, text: "Complete alignment sweep." },
  ]},
  { id: 4, name: "Main Stop Valve", tasks: [
    { id: 8, text: "Install hydraulic line." },
    { id: 9, text: "Install limit switch plate and bar." },
  ]},
];

const sections = [
  ["shift", "01", "Shift information"],
  ["done", "02", "Work Completed (Previous Shift)"],
  ["progress", "03", "Work Completed (Current Shift)"],
  ["planned", "04", "Work Planned (Next Shift)"],
  ["delays", "05", "Work delays"],
  ["accomplishments", "06", "Significant accomplishments"],
  ["concerns", "07", "Concerns / observations"],
  ["tools", "08", "Tools / parts needed"],
  ["personnel", "09", "Personnel on-site"],
];

function Field({ label, children, required = false }: { label: string; children: React.ReactNode; required?: boolean }) {
  return <label className="field"><span>{label}{required && <b> *</b>}</span>{children}</label>;
}

function TextArea({ placeholder, defaultValue }: { placeholder: string; defaultValue?: string }) {
  const [value,setValue]=useState(defaultValue||"");
  const [improved,setImproved]=useState(false);
  const improve=()=>{setValue(value ? value.replace("valve gear checks in progress.","valve gear inspections remain in progress and will continue during the next shift.").replace("Forward progress maintained;","Steady progress was maintained throughout the shift;") : "No concerns were reported during this shift. Work proceeded according to the approved plan.");setImproved(true)};
  return <div className="ai-textarea"><textarea placeholder={placeholder} value={value} onChange={e=>{setValue(e.target.value);setImproved(false)}} rows={3}/><div><span>{improved?"✦ AI suggestion applied — review before saving":""}</span><button type="button" onClick={improve}>✦ Improve writing</button></div></div>;
}

function GroupEditor({ groups, setGroups, planned = false, readOnly = false }: { groups: Group[]; setGroups: (v: Group[]) => void; planned?: boolean; readOnly?: boolean }) {
  const addGroup = () => setGroups([...groups, { id: Date.now(), name: "New work group", tasks: [] }]);
  const addTask = (groupId: number) => setGroups(groups.map(g => g.id === groupId ? { ...g, tasks: [...g.tasks, { id: Date.now(), text: "" }] } : g));
  const updateTask = (groupId: number, taskId: number, text: string) => setGroups(groups.map(g => g.id === groupId ? { ...g, tasks: g.tasks.map(t => t.id === taskId ? { ...t, text } : t) } : g));
  const removeTask = (groupId: number, taskId: number) => setGroups(groups.map(g => g.id === groupId ? { ...g, tasks: g.tasks.filter(t => t.id !== taskId) } : g));
  return <div className={`group-list ${readOnly?"read-only-groups":""}`}>
    {readOnly&&<div className="locked-note"><span>🔒</span><div><b>Previous-shift record — read only</b><small>This content comes from the submitted previous-shift report and cannot be edited in the current draft.</small></div></div>}
    {groups.map((group, gi) => <div className="work-group" key={group.id}>
      <div className="group-head"><span className="drag">{readOnly?"✓":"⠿"}</span><input value={group.name} disabled={readOnly} aria-label={`Group ${gi + 1} name`} onChange={e => setGroups(groups.map(g => g.id === group.id ? {...g, name:e.target.value}:g))}/><span className="task-count">{group.tasks.length} tasks</span>{!readOnly&&<button className="icon-btn" aria-label="Remove group" onClick={() => setGroups(groups.filter(g => g.id !== group.id))}>×</button>}</div>
      {group.tasks.map((task, ti) => <div className="task-row" key={task.id}>
        <span className="task-number">{gi + 1}.{ti + 1}</span>
        <input value={task.text} disabled={readOnly} placeholder="Describe the task" aria-label={`Task ${ti + 1}`} onChange={e => updateTask(group.id, task.id, e.target.value)} />
        {!planned && <select disabled={readOnly} aria-label="Task status" defaultValue={task.status || "Completed"}><option>Completed</option><option>In progress</option><option>Blocked</option></select>}
        {!readOnly&&<button className="icon-btn" aria-label="Remove task" onClick={() => removeTask(group.id, task.id)}>×</button>}
      </div>)}
      {!readOnly&&<button className="inline-add" onClick={() => addTask(group.id)}>＋ Add task</button>}
    </div>)}
    {!readOnly&&<button className="outline-btn" onClick={addGroup}>＋ Add work group</button>}
  </div>;
}

export default function Home() {
  const [view, setView] = useState("Daily Reports");
  const [open, setOpen] = useState<string[]>(["shift", "done", "planned"]);
  const [doneGroups, setDoneGroups] = useState(initialDone);
  const [currentGroups,setCurrentGroups]=useState(initialCurrent);
  const [plannedGroups, setPlannedGroups] = useState(initialPlanned);
  const [saved, setSaved] = useState("Draft saved 10:42 AM");
  const [submitOpen, setSubmitOpen] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportStep, setReportStep] = useState(1);
  const [projectStep, setProjectStep] = useState(1);
  const [carried, setCarried] = useState(false);
  const [carryReviewOpen,setCarryReviewOpen]=useState(true);
  const [voiceOpen,setVoiceOpen]=useState(false);
  const [voiceStep,setVoiceStep]=useState(1);
  const [aiChecked,setAiChecked]=useState(false);
  const [handoffOpen,setHandoffOpen]=useState(false);
  const progress = useMemo(() => Math.round((open.length / sections.length) * 100), [open]);
  const toggle = (key: string) => setOpen(open.includes(key) ? open.filter(x => x !== key) : [...open, key]);
  const save = () => setSaved(`Draft saved ${new Date().toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})}`);

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><strong>FIELD OPS</strong><span>Daily Status Reporting</span></div>
      <nav aria-label="Main navigation">{Object.keys(icons).map(item => <button key={item} className={view === item || (view === "Project Detail" && item === "Projects") ? "active" : ""} onClick={() => setView(item)}><i>{icons[item]}</i>{item}</button>)}</nav>
      <div className="profile"><div className="avatar">JL</div><div><b>Jordan Lee</b><span>Project Manager</span></div><span>⌄</span></div>
    </aside>

    <main>
      <header className="topbar">
        <div className="crumbs"><span>Projects</span><b>/</b><strong>DEMO-1001</strong><b>/</b><span>{view}</span></div>
        <div className="top-actions"><span className="saved">✓ {saved}</span>{view === "Daily Reports" ? <><button className="secondary" onClick={save}>▣ Save draft</button><button className="primary" onClick={() => setSubmitOpen(true)}>Review & submit →</button></> : <button className="primary" onClick={() => setReportOpen(true)}>＋ New report</button>}</div>
      </header>

      <div className="content">
        {view === "Daily Reports" ? <>
          <section className="project-card">
            <div><small>ACTIVE PROJECT</small><h1>DEMO-1001</h1><h2>North River Energy Center</h2></div>
            <div className="project-meta"><span><b>Customer</b>Sample Energy Cooperative</span><span><b>Equipment</b>Demo Turbine Model · Serial DEMO-001</span><span><b>Location</b>Sample City, TX</span><span><b>Project dates</b>Jul 01–Jul 18, 2026</span></div>
            <span className="status">● IN PROGRESS</span>
          </section>

          <section className="steps" aria-label="Report workflow">
            {[["✓","Project setup"],["2","Current shift"],["3","Submit & notify"],["4","Next shift"],["5","Finalize"]].map((s,i)=><div key={s[1]} className={i<2?"current":""}><span>{s[0]}</span><b>{s[1]}</b>{i<4&&<i/>}</div>)}
          </section>

          <div className="page-heading"><div><h2>Current Shift Daily Status Report</h2><p>Complete each section, then review the generated report before submitting.</p></div><div className="report-heading-actions"><button className="voice-btn" onClick={()=>{setVoiceStep(1);setVoiceOpen(true)}}>◉ Record shift update</button><div className="completion"><span>{progress}% reviewed</span><i><b style={{width:`${progress}%`}}/></i></div></div></div>

          <section className={`carry-forward ${carried?"applied":""}`}>
            <div className="carry-forward-head"><div className="carry-icon">↻</div><div><span className="eyebrow">PREVIOUS SHIFT HANDOFF</span><h3>{carried?"Previous shift tasks added":"Previous shift work is ready"}</h3><p>{carried?"Five tasks were added to Work Accomplished and are ready for status updates.":"Review planned work from the previous report before adding it to this draft."}</p></div><div className="previous-shift-meta"><b>Jul 2 · Night Shift</b><span>Submitted 6:09 AM by Taylor Kim</span></div><button className="carry-toggle" onClick={()=>setCarryReviewOpen(!carryReviewOpen)}>{carried?"View tasks":carryReviewOpen?"Hide":"Review 5 tasks"} {carryReviewOpen?"⌃":"⌄"}</button></div>
            {carryReviewOpen&&<div className="carry-forward-body">
              <div className="previous-shift-results"><div className="result-stat completed"><i>✓</i><span><strong>4 tasks completed</strong><small>Finished and documented during the night shift</small></span></div><div className="result-stat open"><i>↻</i><span><strong>5 tasks remain open</strong><small>Planned work available to carry into this shift</small></span></div><div className="result-stat blocked"><i>!</i><span><strong>0 tasks blocked</strong><small>No unresolved delay reported</small></span></div></div>
              <details className="completed-previous"><summary><span><i>✓</i><b>Completed during previous shift</b><em>4 completed</em></span><small>View completed work</small></summary><div className="completed-task-list">{[["HP Control Valve","Installed hinge pins with thrust disks"],["HP Control Valve","Installed spring assemblies"],["HP Control Valve","Set spring height to specification"],["Main Stop Valve","Finalized HPESV assembly"]].map((t,i)=><div key={t[1]}><span className="complete-check">✓</span><span><small>{t[0]} · {`3.${i+1}`}</small><b>{t[1]}</b></span><em>Completed</em></div>)}</div></details>
              <div className="open-work-label"><div><span>↻</span><div><b>Open work carried into this shift</b><small>These tasks were planned but not marked complete in the previous report.</small></div></div><em>5 open</em></div>
              <div className="handoff-ai"><span>✦</span><div><b>AI handoff summary</b><p>Alignment work remains open. The next shift should complete the LP crossover pipe, gland vent pipe and hydraulic connections.</p></div><button>View previous DSR</button></div>
              <div className="carry-review-toolbar"><label><input type="checkbox" defaultChecked/> Select all 5 tasks</label><span>Choose tasks to add to <b>Work Accomplished</b></span></div>
              <div className="carry-groups">
                <div className="carry-group"><div className="carry-group-title"><b>Turbine</b><span>3 tasks</span></div>{["Install LP crossover pipe — final","Install inlet gland vent pipe","Complete alignment sweep"].map((t,i)=><label key={t}><input type="checkbox" defaultChecked disabled={carried}/><span><small>{`4.1.${i+1}`}</small><b>{t}</b></span><em>{carried?"Ready to update":"Planned"}</em></label>)}</div>
                <div className="carry-group"><div className="carry-group-title"><b>Main Stop Valve</b><span>2 tasks</span></div>{["Install hydraulic line","Install limit switch plate and bar"].map((t,i)=><label key={t}><input type="checkbox" defaultChecked disabled={carried}/><span><small>{`4.2.${i+1}`}</small><b>{t}</b></span><em>{carried?"Ready to update":"Planned"}</em></label>)}</div>
              </div>
              <div className="carry-footer"><div><b>{carried?"✓ 5 tasks added to this draft":"5 of 5 tasks selected"}</b><span>{carried?"Update each task as Completed, In progress, Blocked or Not started.":"Original wording and work-group organization will be preserved."}</span></div>{!carried&&<><button className="secondary" onClick={()=>setCarryReviewOpen(false)}>Review later</button><button className="primary" onClick={()=>{setCarried(true);setOpen([...new Set([...open,"done"])]);}}>Add 5 tasks to this report →</button></>}</div>
            </div>}
          </section>

          <div className="accordion-stack">
          {sections.map(([key,num,title]) => <section className={`accordion ${open.includes(key)?"expanded":""}`} key={key}>
            <button className="accordion-title" onClick={() => toggle(key)} aria-expanded={open.includes(key)}><span><em>{num}</em>{title}</span><i>⌄</i></button>
            {open.includes(key) && <div className="accordion-body">
              {key === "shift" && <div className="form-grid">
                <Field label="Report date" required><input type="date" defaultValue="2026-07-03" /></Field>
                <Field label="Shift" required><div className="segmented"><button className="selected">Day shift</button><button>Night shift</button></div></Field>
                <Field label="Shift start" required><input type="time" defaultValue="06:00" /></Field>
                <Field label="Shift end" required><input type="time" defaultValue="18:00" /></Field>
                <Field label="Prepared by" required><select defaultValue="Jordan Lee"><option>Jordan Lee</option><option>Casey Smith</option><option>Taylor Kim</option></select></Field>
                <Field label="Weather"><select defaultValue="Clear · 92°F"><option>Clear · 92°F</option><option>Cloudy</option><option>Rain</option></select></Field>
                <Field label="Crew on site"><input type="number" defaultValue="8" /></Field>
                <Field label="Hours worked"><input type="number" defaultValue="12" /></Field>
                <Field label="Outage summary"><TextArea placeholder="Briefly summarize the outage scope" defaultValue="Major inspection of turbine and valves; minor generator inspection." /></Field>
              </div>}
              {key === "done" && <GroupEditor groups={doneGroups} setGroups={setDoneGroups} readOnly />}
              {key === "planned" && <GroupEditor groups={plannedGroups} setGroups={setPlannedGroups} planned />}
              {key === "progress" && <GroupEditor groups={currentGroups} setGroups={setCurrentGroups} />}
              {key === "delays" && <div className="form-grid two"><Field label="Delay status"><select><option>No delays</option><option>Active delay</option><option>Resolved delay</option></select></Field><Field label="Impact"><select><option>No schedule impact</option><option>Minor impact</option><option>Critical impact</option></select></Field><Field label="Delay details"><TextArea placeholder="Describe cause, duration, owner, and recovery plan" /></Field></div>}
              {key === "accomplishments" && <TextArea placeholder="Highlight important milestones" defaultValue="Forward progress maintained; HP control valve assembly finalized." />}
              {key === "concerns" && <TextArea placeholder="Document safety, quality, schedule, or customer observations" />}
              {key === "tools" && <div className="parts-table"><div><b>Part / tool</b><b>Quantity</b><b>Needed by</b><b>Status</b></div><div><input defaultValue="DEMO-PART-001 Temperature Transducer"/><input defaultValue="1"/><input type="date" defaultValue="2026-07-04"/><select><option>Requested</option><option>On site</option></select></div><button className="inline-add">＋ Add item</button></div>}
              {key === "personnel" && <div className="personnel-list">{[["Casey Smith","Project Manager","6:00 AM","6:00 PM"],["Taylor Kim","Dayshift Engineer","6:00 AM","6:00 PM"],["Riley Chen","Dayshift Lead","6:00 AM","6:00 PM"]].map(p=><div key={p[0]}><span className="mini-avatar">{p[0].split(" ").map(x=>x[0]).join("")}</span><input defaultValue={p[0]}/><input defaultValue={p[1]}/><input type="time" defaultValue="06:00"/><input type="time" defaultValue="18:00"/><button className="icon-btn">×</button></div>)}<button className="outline-btn">＋ Add person</button></div>}
            </div>}
          </section>)}
          </div>
          <div className="sticky-actions"><div><b>DSR-2026-0703-D</b><span>9 sections · {doneGroups.reduce((n,g)=>n+g.tasks.length,0)+currentGroups.reduce((n,g)=>n+g.tasks.length,0)+plannedGroups.reduce((n,g)=>n+g.tasks.length,0)} tasks</span></div><button className="secondary" onClick={save}>Save draft</button><button className="primary" onClick={() => setSubmitOpen(true)}>Review & submit →</button></div>
        </> : view === "Projects" ? <ProjectsView onOpenProject={()=>setView("Project Detail")} onNewProject={()=>{setProjectStep(1);setProjectOpen(true)}}/> : view === "Project Detail" ? <ProjectDetail onBack={()=>setView("Projects")} onNewReport={()=>setReportOpen(true)} onOpenReport={()=>setView("Daily Reports")}/> : view === "Consolidated Log" ? <LogView/> : view === "Team & Stakeholders" ? <TeamView/> : <DashboardView onOpen={()=>setReportOpen(true)} onProject={()=>{setProjectStep(1);setProjectOpen(true)}}/>} 
      </div>
    </main>

    {submitOpen && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Review and submit report"><div className="modal review-modal"><div className="modal-head"><div><small>REPORT PREVIEW</small><h2>DSR · July 3, 2026 · Day Shift</h2></div><button className="icon-btn" onClick={()=>setSubmitOpen(false)}>×</button></div><div className="review-grid"><div><span>Project</span><b>DEMO-1001 · North River Energy Center</b></div><div><span>Prepared by</span><b>Jordan Lee</b></div><div><span>Work groups</span><b>{doneGroups.length} accomplished · {plannedGroups.length} planned</b></div><div><span>Recipients</span><b>5 stakeholders</b></div></div><section className={`ai-check ${aiChecked?"complete":""}`}><div><i>✦</i><span><b>AI completeness check</b><small>Reviews the report for missing or inconsistent information.</small></span></div>{!aiChecked?<button onClick={()=>setAiChecked(true)}>Run AI check</button>:<><strong>✓ Check complete</strong><ul><li className="pass">All required shift fields are complete</li><li className="pass">All 9 tasks have a status or next action</li><li className="warning-item">Add a needed-by date for the temperature transducer</li><li className="pass">No conflicting delay information found</li></ul></>}</section><div className="checklist"><label><input type="checkbox" defaultChecked/> Generate PDF report</label><label><input type="checkbox" defaultChecked/> Email PDF to project stakeholders</label><label><input type="checkbox" defaultChecked/> Save report to SharePoint project folder</label><label><input type="checkbox" defaultChecked/> Carry planned work into next shift</label></div><div className="preview-note"><b>{aiChecked?"Review the highlighted item, then submit":"Run the AI check before submitting"}</b><span>AI suggestions do not replace PM or FSR review and approval.</span></div><div className="modal-actions"><button className="secondary" onClick={()=>setSubmitOpen(false)}>Back to report</button><button className="secondary">Preview PDF</button><button className="primary" disabled={!aiChecked} onClick={()=>{setSubmitOpen(false);setSaved("Submitted successfully");setHandoffOpen(true)}}>Submit DSR</button></div></div></div>}
    {voiceOpen&&<VoiceCapture step={voiceStep} setStep={setVoiceStep} close={()=>setVoiceOpen(false)} apply={()=>{setVoiceOpen(false);setOpen([...new Set([...open,"done","progress","tools","planned"])])}}/>}
    {handoffOpen&&<HandoffSummary close={()=>setHandoffOpen(false)}/>} 
    {projectOpen && <ProjectWizard step={projectStep} setStep={setProjectStep} close={()=>setProjectOpen(false)} finish={()=>{setProjectOpen(false);setReportOpen(true)}}/>}
    {reportOpen && <NewReportWizard step={reportStep} setStep={setReportStep} close={()=>{setReportOpen(false);setReportStep(1)}} start={()=>{setReportOpen(false);setReportStep(1);setView("Daily Reports");setSaved("New report draft started")}}/>}
  </div>;
}

function VoiceCapture({step,setStep,close,apply}:{step:number;setStep:(n:number)=>void;close:()=>void;apply:()=>void}) { return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="AI voice to report"><div className="modal voice-modal"><div className="modal-head"><div><small>AI VOICE-TO-REPORT</small><h2>{step===1?"Record your shift update":"Review organized report notes"}</h2></div><button className="icon-btn" onClick={close}>×</button></div><div className="wizard-body">{step===1?<><div className="recording"><div className="mic">●</div><b>Ready to record</b><span>Speak naturally about completed work, open work, delays, parts and next steps.</span><div className="wave"><i/><i/><i/><i/><i/><i/><i/><i/></div><button className="primary" onClick={()=>setStep(2)}>◉ Start recording</button></div><div className="sample-voice"><b>Example</b><p>“We installed the hydraulic line on the main stop valve. Alignment is still underway, and we need the temperature transducer before tomorrow’s day shift.”</p></div></>:<><div className="ai-disclaimer">✦ AI organized your voice note. Review every item before adding it to the report.</div><div className="organized-notes"><section><b>Work accomplished</b><p>Main Stop Valve — Installed the hydraulic line.</p></section><section><b>Work in progress</b><p>Turbine — Alignment sweep remains underway.</p></section><section><b>Tools / parts needed</b><p>Temperature transducer required before the next day shift.</p></section><section><b>Work planned</b><p>Complete alignment sweep after the transducer is available.</p></section></div></>}</div><div className="modal-actions"><button className="secondary" onClick={step===1?close:()=>setStep(1)}>{step===1?"Cancel":"Record again"}</button>{step===2&&<button className="primary" onClick={apply}>Add to report</button>}</div></div></div> }

function HandoffSummary({close}:{close:()=>void}) { return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="AI shift handoff summary"><div className="modal handoff-modal"><div className="modal-head"><div><small>✦ AI SHIFT HANDOFF</small><h2>Day shift summary</h2></div><button className="icon-btn" onClick={close}>×</button></div><div className="handoff-body"><div className="handoff-success">✓ Report submitted, emailed to 5 stakeholders and saved to SharePoint.</div><p className="handoff-summary">Four tasks were completed during the day shift. Alignment work remains in progress, and the team is waiting for a temperature transducer. The next shift should complete the alignment sweep and continue Main Stop Valve assembly.</p><div className="handoff-stats"><span><strong>4</strong>Completed</span><span><strong>2</strong>In progress</span><span><strong>1</strong>Part needed</span><span><strong>5</strong>Next-shift tasks</span></div><div className="handoff-actions"><label><input type="checkbox" defaultChecked/> Include in stakeholder email</label><label><input type="checkbox" defaultChecked/> Show at the start of the next shift</label></div><small className="ai-footnote">AI-generated summary. Verify technical accuracy before sharing.</small></div><div className="modal-actions"><button className="secondary">Copy summary</button><button className="primary" onClick={close}>Done</button></div></div></div> }

function DashboardView({onOpen,onProject}:{onOpen:()=>void;onProject:()=>void}) { return <><div className="page-heading"><div><h2>Operations dashboard</h2><p>Today’s project reporting activity.</p></div><div className="heading-actions"><button className="secondary" onClick={onProject}>＋ New project</button><button className="primary" onClick={onOpen}>＋ New report</button></div></div><div className="metrics">{[["3","Active projects"],["7","Reports this week"],["1","Draft requires attention"],["100%","Reports delivered"]].map(x=><div key={x[1]}><strong>{x[0]}</strong><span>{x[1]}</span></div>)}</div><LogView/></> }
function ProjectsView({onOpenProject,onNewProject}:{onOpenProject:()=>void;onNewProject:()=>void}) { return <><div className="page-heading"><div><h2>Projects</h2><p>Create projects, assign teams, and manage reporting periods.</p></div><button className="primary" onClick={onNewProject}>＋ New project</button></div><section className="setup-guide"><div><small>GETTING STARTED</small><h3>From a new project to the first daily report</h3></div>{[["1","Project details","Add customer, site, equipment and job dates."],["2","Team","Assign PMs and FSRs with individual dates."],["3","Stakeholders","Choose who receives every submitted DSR."],["4","First report","Select the shift and begin the daily report."]].map(x=><div className="guide-step" key={x[0]}><i>{x[0]}</i><span><b>{x[1]}</b><small>{x[2]}</small></span></div>)}</section><section className="table-card"><div className="table-head"><b>Project</b><b>Customer</b><b>Dates</b><b>Reports</b><b>Status</b></div><button className="table-row clickable row-button" onClick={onOpenProject}><b>DEMO-1001<br/><span>North River Energy Center</span></b><span>Sample Energy Cooperative</span><span>Jul 01–Jul 18</span><span>7 DSRs</span><span className="status">● IN PROGRESS</span></button><button className="table-row clickable row-button" onClick={onOpenProject}><b>DEMO-1002<br/><span>West Ridge Power Station</span></b><span>Demo Utility Services</span><span>Jun 26–Jul 08</span><span>12 DSRs</span><span className="status warning">● ENDING SOON</span></button></section></> }

const projectReports = [
  {id:"DSR-DEMO-0703-D",date:"Jul 3, 2026",shift:"Day",author:"Jordan Lee",time:"6:18 PM",status:"Submitted",delivery:"PDF sent · SharePoint saved"},
  {id:"DSR-DEMO-0702-N",date:"Jul 2, 2026",shift:"Night",author:"Taylor Kim",time:"6:09 AM",status:"Submitted",delivery:"PDF sent · SharePoint saved"},
  {id:"DSR-DEMO-0702-D",date:"Jul 2, 2026",shift:"Day",author:"Jordan Lee",time:"6:24 PM",status:"Submitted",delivery:"PDF sent · SharePoint saved"},
  {id:"DSR-DEMO-0701-N",date:"Jul 1, 2026",shift:"Night",author:"Taylor Kim",time:"6:11 AM",status:"Submitted",delivery:"PDF sent · SharePoint saved"},
  {id:"DSR-DEMO-0701-D",date:"Jul 1, 2026",shift:"Day",author:"Jordan Lee",time:"5:57 PM",status:"Submitted",delivery:"PDF sent · SharePoint saved"},
  {id:"DSR-DEMO-0630-N",date:"Jun 30, 2026",shift:"Night",author:"Taylor Kim",time:"—",status:"Draft",delivery:"Not delivered"},
  {id:"DSR-DEMO-0630-D",date:"Jun 30, 2026",shift:"Day",author:"Jordan Lee",time:"6:02 PM",status:"Submitted",delivery:"PDF sent · SharePoint saved"},
];

function ProjectDetail({onBack,onNewReport,onOpenReport}:{onBack:()=>void;onNewReport:()=>void;onOpenReport:()=>void}) { return <>
  <button className="back-link" onClick={onBack}>← All projects</button>
  <section className="project-detail-hero"><div><small>ACTIVE PROJECT</small><h1>DEMO-1001</h1><h2>North River Energy Center</h2><p>Sample Energy Cooperative · Sample City, TX</p></div><div className="project-hero-actions"><button className="secondary">Edit project</button><button className="primary create-report-cta" onClick={onNewReport}>＋ Create New Report</button></div><div className="project-facts"><span><small>EQUIPMENT</small><b>Demo Turbine Model · Serial DEMO-001</b></span><span><small>PROJECT DATES</small><b>Jul 01–Jul 18, 2026</b></span><span><small>TEAM</small><b>5 assigned</b></span><span><small>RECIPIENTS</small><b>5 stakeholders</b></span></div></section>
  <div className="report-summary"><div><strong>7</strong><span>Total reports</span></div><div><strong>6</strong><span>Submitted</span></div><div><strong>1</strong><span>Draft</span></div><div><strong>Jul 3</strong><span>Latest report</span></div></div>
  <div className="reports-heading"><div><h2>Daily Status Reports</h2><p>All reports created under this project, newest first.</p></div><div className="report-tools"><select aria-label="Filter report status"><option>All statuses</option><option>Submitted</option><option>Draft</option></select><button className="secondary">⇩ Export all</button></div></div>
  <section className="reports-table"><div className="reports-table-head"><b>Report</b><b>Shift</b><b>Prepared by</b><b>Submitted</b><b>Status</b><b>Delivery</b><b></b></div>{projectReports.map(r=><button className="report-record" key={r.id} onClick={onOpenReport}><span><b>{r.date}</b><small>{r.id}</small></span><span className={`shift-badge ${r.shift.toLowerCase()}`}>{r.shift}</span><span>{r.author}</span><span>{r.time}</span><span className={`report-status ${r.status.toLowerCase()}`}>{r.status}</span><span className={r.status==="Submitted"?"delivered":"muted"}>{r.delivery}</span><span className="chevron">›</span></button>)}</section>
  <div className="new-report-banner"><div><b>Ready for the next shift?</b><span>Create a new report with planned work carried forward automatically.</span></div><button className="primary" onClick={onNewReport}>＋ Create New Report</button></div>
  </> }

function WizardSteps({current}:{current:number}) { return <div className="wizard-steps">{[[1,"Project"],[2,"Team"],[3,"Recipients"],[4,"Review"]].map(([n,label])=><div className={current>=n?"done":""} key={n}><i>{current>n?"✓":n}</i><span>{label}</span></div>)}</div> }

function ProjectWizard({step,setStep,close,finish}:{step:number;setStep:(n:number)=>void;close:()=>void;finish:()=>void}) {
  return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Create new project"><div className="modal wizard-modal">
    <div className="modal-head"><div><small>NEW PROJECT</small><h2>{step===1?"Enter project details":step===2?"Build the project team":step===3?"Choose report recipients":"Review and create project"}</h2></div><button className="icon-btn" onClick={close}>×</button></div>
    <WizardSteps current={step}/>
    <div className="wizard-body">
      {step===1&&<div className="wizard-form"><Field label="Project job number" required><input defaultValue="DEMO-1003"/></Field><Field label="Project / site name" required><input placeholder="e.g., Sample Generation Station"/></Field><Field label="Customer" required><input placeholder="Sample customer organization"/></Field><Field label="Location" required><input placeholder="City, State"/></Field><Field label="Equipment"><input placeholder="e.g., Demo Turbine Model"/></Field><Field label="Serial number"><input placeholder="Equipment serial number"/></Field><Field label="Start date" required><input type="date"/></Field><Field label="Expected end date" required><input type="date"/></Field><Field label="Outage scope"><TextArea placeholder="Describe the project and outage scope"/></Field></div>}
      {step===2&&<><div className="wizard-note">Team dates can be different from the overall project dates and updated later.</div><div className="wizard-table"><div><b>Team member</b><b>Role</b><b>Start</b><b>End</b><b></b></div>{[["Jordan Lee","Project Manager"],["Taylor Kim","Field Service Rep"]].map(p=><div key={p[0]}><select defaultValue={p[0]}><option>{p[0]}</option><option>Casey Smith</option></select><select defaultValue={p[1]}><option>{p[1]}</option><option>Project Manager</option><option>Field Service Rep</option><option>Engineer</option></select><input type="date" defaultValue="2026-07-01"/><input type="date" defaultValue="2026-07-18"/><button className="icon-btn">×</button></div>)}</div><button className="outline-btn">＋ Add team member</button></>}
      {step===3&&<><div className="wizard-note">These stakeholders will receive each submitted report as a PDF attachment.</div><div className="recipient-list">{[["Customer Contact","customer.contact@example.com","Customer stakeholder"],["Operations Contact","operations.contact@example.com","Operations lead"]].map(p=><label key={p[1]}><input type="checkbox" defaultChecked/><span className="mini-avatar">{p[0].split(" ").map(x=>x[0]).join("")}</span><span><b>{p[0]}</b><small>{p[1]} · {p[2]}</small></span></label>)}</div><button className="outline-btn">＋ Add stakeholder</button><label className="sharepoint"><input type="checkbox" defaultChecked/><span><b>Save reports to SharePoint</b><small>/Projects/DEMO-1003/Daily Status Reports</small></span></label></>}
      {step===4&&<div className="project-review"><div><small>PROJECT</small><b>DEMO-1003 · New Sample Project</b></div><div><small>CUSTOMER & SITE</small><b>Sample customer · Sample City, TX</b></div><div><small>TEAM</small><b>2 report creators assigned</b></div><div><small>REPORT DISTRIBUTION</small><b>2 recipients · SharePoint enabled</b></div><div className="preview-note"><b>Ready to create</b><span>The project remains editable after creation. Next, you will start its first daily report.</span></div></div>}
    </div>
    <div className="modal-actions"><button className="secondary" onClick={step===1?close:()=>setStep(step-1)}>{step===1?"Cancel":"← Back"}</button><button className="primary" onClick={step===4?finish:()=>setStep(step+1)}>{step===4?"Create project & start report":"Continue →"}</button></div>
  </div></div>
}

function NewReportWizard({step,setStep,close,start}:{step:number;setStep:(n:number)=>void;close:()=>void;start:()=>void}) {
  const titles=["Choose the project and shift","Review previous shift work","Confirm report setup"];
  return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Create new daily report"><div className="modal new-report-modal">
    <div className="modal-head"><div><small>NEW DAILY STATUS REPORT</small><h2>{titles[step-1]}</h2></div><button className="icon-btn" onClick={close}>×</button></div>
    <div className="wizard-body"><div className="report-flow"><span className={step>=1?"done":""}>{step>1?"✓":"1"}</span><i className={step>1?"done":""}/><span className={step>=2?"done":""}>{step>2?"✓":"2"}</span><i className={step>2?"done":""}/><span className={step>=3?"done":""}>3</span></div><div className="report-flow-labels"><b className={step===1?"active":""}>Project & shift</b><b className={step===2?"active":""}>Carry forward</b><b className={step===3?"active":""}>Confirm & start</b></div>
      {step===1&&<><div className="wizard-form"><Field label="Active project" required><select defaultValue="DEMO-1001"><option value="DEMO-1001">DEMO-1001 · North River Energy Center</option><option value="DEMO-1002">DEMO-1002 · West Ridge Power Station</option></select></Field><Field label="Report date" required><input type="date" defaultValue="2026-07-03"/></Field><Field label="Shift" required><div className="segmented"><button className="selected">Day shift</button><button>Night shift</button></div></Field><Field label="Prepared by" required><select><option>Jordan Lee · Project Manager</option><option>Taylor Kim · Field Service Rep</option></select></Field><Field label="Shift start"><input type="time" defaultValue="06:00"/></Field><Field label="Shift end"><input type="time" defaultValue="18:00"/></Field></div><div className="previous-report"><b>Previous report</b><span>July 2, 2026 · Night Shift · Submitted by Taylor Kim</span><em>5 planned tasks</em></div></>}
      {step===2&&<><label className="carry-choice"><input type="checkbox" defaultChecked/><span><b>Bring forward planned work from the previous shift</b><small>Selected tasks will appear in Work Accomplished for confirmation.</small></span></label><div className="carry-task-list">{["Install LP crossover pipe — final","Install inlet gland vent pipe","Complete alignment sweep","Install hydraulic line","Install limit switch plate and bar"].map((task,i)=><label key={task}><input type="checkbox" defaultChecked/><span><b>{i<3?"Turbine":"Main Stop Valve"}</b>{task}</span><em>Planned</em></label>)}</div><button className="outline-btn">＋ Add another starting task</button></>}
      {step===3&&<div className="report-confirm"><div><small>PROJECT</small><b>DEMO-1001 · North River Energy Center</b></div><div><small>REPORT</small><b>July 3, 2026 · Day Shift · 6:00 AM–6:00 PM</b></div><div><small>PREPARED BY</small><b>Jordan Lee · Project Manager</b></div><div><small>CARRY-FORWARD</small><b>5 tasks ready for review</b></div><div className="delivery-summary"><b>After submission</b><span>PDF emailed to 5 stakeholders</span><span>Saved to the project SharePoint folder</span><span>Planned work carried into the next shift</span></div></div>}
    </div><div className="modal-actions"><button className="secondary" onClick={step===1?close:()=>setStep(step-1)}>{step===1?"Cancel":"← Back"}</button><button className="primary" onClick={step===3?start:()=>setStep(step+1)}>{step===3?"Start daily report →":"Continue →"}</button></div>
  </div></div>
}

function LogView() { return <><div className="page-heading"><div><h2>Consolidated project log</h2><p>Every submitted shift report in one chronological record.</p></div><button className="secondary">⇩ Export consolidated PDF</button></div><section className="table-card"><div className="table-head log"><b>Report</b><b>Shift</b><b>Prepared by</b><b>Submitted</b><b>Delivery</b></div>{[["Jul 3, 2026","Day","Jordan Lee","6:18 PM"],["Jul 2, 2026","Night","Taylor Kim","6:09 AM"],["Jul 2, 2026","Day","Jordan Lee","6:24 PM"]].map(r=><div className="table-row log" key={r.join()}><b>{r[0]}<br/><span>DSR · DEMO-1001</span></b><span>{r[1]}</span><span>{r[2]}</span><span>{r[3]}</span><span className="delivered">✓ PDF sent & saved</span></div>)}</section><div className="finalize-card"><div><small>PROJECT CLOSEOUT</small><h3>Finalize when all field work is complete</h3><p>This creates the final consolidated PDF and prevents new daily reports.</p></div><button className="danger-btn">Finalize project</button></div></> }
function TeamView() { return <><div className="page-heading"><div><h2>Team & stakeholders</h2><p>Control project access, assignment dates, and report distribution.</p></div><button className="primary">＋ Add person</button></div><section className="table-card"><div className="table-head team"><b>Person</b><b>Role</b><b>Assignment</b><b>Daily report</b><b>Actions</b></div>{[["JL","Jordan Lee","Project Manager","Jul 1–Jul 18","Can create"],["TK","Taylor Kim","Field Service Rep","Jul 1–Jul 12","Can create"],["CC","Customer Contact","Customer stakeholder","Full project","Email recipient"]].map(p=><div className="table-row team" key={p[1]}><b className="person"><i className="mini-avatar">{p[0]}</i>{p[1]}</b><span>{p[2]}</span><span>{p[3]}</span><span>{p[4]}</span><button className="text-btn">Edit</button></div>)}</section></> }
