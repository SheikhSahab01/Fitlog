import { useEffect, useMemo, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Dumbbell } from 'lucide-react';
import { db } from './firestore';
import { Toast } from './components/common/Toast';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { MobileNav } from './components/layout/MobileNav';
import { ProfilePage } from './features/profile/ProfilePage';
import { ProgressPage } from './features/progress/ProgressPage';
import { OverviewPage } from './features/workout/OverviewPage';
import { DailyWorkoutPage } from './features/workout/DailyWorkoutPage';
import { ExerciseFormModal } from './features/workout/ExerciseFormModal';
import { DeleteExerciseDialog } from './features/workout/DeleteExerciseDialog';
import { MUSCLES } from './constants/exercises';
import type { Status, SetEntry, ExerciseEntry, DayEntry, Store, Profile } from './types/models';

const DEFAULT_PROFILE: Profile = { name: 'My FitLog', goal: 'Build consistency', height: '', weight: '', unit: 'kg', darkMode: false, reducedMotion: false };
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const parseStore = (value: unknown): Store | null => {
  if (!isRecord(value)) return null;
  const valid = Object.entries(value).every(([date, day]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isRecord(day) || !Array.isArray(day.exercises)) return false;
    if (day.status !== undefined && day.status !== 'present' && day.status !== 'missed' && day.status !== 'holiday') return false;
    return day.exercises.every(exercise => isRecord(exercise)
      && typeof exercise.id === 'string'
      && typeof exercise.muscle === 'string'
      && typeof exercise.exercise === 'string'
      && (exercise.unit === undefined || exercise.unit === 'kg' || exercise.unit === 'lb')
      && Array.isArray(exercise.sets)
      && exercise.sets.every(set => isRecord(set) && typeof set.weight === 'string' && typeof set.reps === 'string'));
  });
  return valid ? value as Store : null;
};
const parseProfile = (value: unknown): Profile | null => {
  if (!isRecord(value)) return null;
  const unit = value.unit === 'kg' || value.unit === 'lb' ? value.unit : DEFAULT_PROFILE.unit;
  const name = typeof value.name === 'string' ? value.name.slice(0, 32) : DEFAULT_PROFILE.name;
  const goal = typeof value.goal === 'string' ? value.goal : DEFAULT_PROFILE.goal;
  const height = typeof value.height === 'string' && (value.height === '' || Number.isFinite(Number(value.height))) ? value.height : DEFAULT_PROFILE.height;
  const weight = typeof value.weight === 'string' && (value.weight === '' || Number.isFinite(Number(value.weight))) ? value.weight : DEFAULT_PROFILE.weight;
  return {
    name,
    goal,
    height,
    weight,
    unit,
    darkMode: typeof value.darkMode === 'boolean' ? value.darkMode : DEFAULT_PROFILE.darkMode,
    reducedMotion: typeof value.reducedMotion === 'boolean' ? value.reducedMotion : DEFAULT_PROFILE.reducedMotion,
  };
};
const today = new Date();
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parseDate = (s: string) => { const [y,m,d] = s.split('-').map(Number); return new Date(y,m-1,d); };
const longDate = (s: string) => parseDate(s).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const shortDate = (s: string) => parseDate(s).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
const emptyDay = (): DayEntry => ({ exercises: [] });
const NATIONAL_HOLIDAYS = ['01-26','08-15','10-02'];
const defaultStatusForDate = (date: string): Status | undefined => {
  const parsed = parseDate(date);
  const monthDay = `${String(parsed.getMonth()+1).padStart(2,'0')}-${String(parsed.getDate()).padStart(2,'0')}`;
  return parsed.getDay() === 0 || NATIONAL_HOLIDAYS.includes(monthDay) ? 'holiday' : undefined;
};

function App({ uid, email, onLogout }: { uid: string; email: string; onLogout: () => Promise<void> }) {
  const [store,setStore] = useState<Store>({});
  const [selected,setSelected] = useState(iso(today));
  const [page,setPage] = useState<'home'|'workout'|'progress'|'profile'>('home');
  const [profile,setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [dataWarning,setDataWarning] = useState('');
  const [dataLoading,setDataLoading] = useState(true);
  const [dataReady,setDataReady] = useState(false);
  const [isBooting,setIsBooting] = useState(true);
  const [muscle,setMuscle] = useState('Chest');
  const [exercise,setExercise] = useState(MUSCLES.Chest[0]);
  const [sets,setSets] = useState<SetEntry[]>([{weight:'',reps:''},{weight:'',reps:''},{weight:'',reps:''}]);
  const [entryUnit,setEntryUnit] = useState<'kg'|'lb'>(profile.unit);
  const [editing,setEditing] = useState<string|null>(null);
  const [showForm,setShowForm] = useState(false);
  const [toast,setToast] = useState('');
  const [confirmDelete,setConfirmDelete] = useState<string|null>(null);
  const accountName = email
    .split('@')[0]
    .replace(/[._-]+/g,' ')
    .replace(/\b\w/g,(letter)=>letter.toUpperCase())
    || 'FitLog User';
  const storedCurrent = store[selected] || emptyDay();
  const current = { ...storedCurrent, status: storedCurrent.status || defaultStatusForDate(selected) };
  const dates = useMemo(() => Array.from({length:30},(_,i)=>{const d=new Date(today);d.setDate(today.getDate()-29+i);return iso(d);}),[]);
  const presentCount = Object.values(store).filter(d=>d.status==='present').length;
  const workoutCount = Object.values(store).filter(d=>d.exercises.length>0).length;
  const totalSets = Object.values(store).reduce((n,d)=>n+d.exercises.reduce((a,e)=>a+e.sets.length,0),0);
  const muscleStats = useMemo(() => Object.keys(MUSCLES).map(name => { const entries = Object.values(store).flatMap(day => day.exercises).filter(entry => entry.muscle === name); return { name, exercises: entries.length, sets: entries.reduce((sum, entry) => sum + entry.sets.length, 0) }; }).filter(item => item.exercises > 0).sort((a,b) => b.exercises-a.exercises), [store]);
  useEffect(() => {
    let active = true;
    if (!db) {
      setDataWarning('Cloud storage is unavailable.');
      setDataLoading(false);
      setDataReady(false);
      return;
    }
    setDataLoading(true);
    setDataReady(false);
    getDoc(doc(db, 'users', uid))
      .then((snapshot) => {
        if (!active) return;
        if (!snapshot.exists()) {
          setStore({});
          setProfile(DEFAULT_PROFILE);
          setDataWarning('');
          setDataReady(true);
          return;
        }
        const data = snapshot.data();
        const savedStore = parseStore(data.workouts);
        const savedProfile = parseProfile(data.profile);
        setStore(savedStore ?? {});
        setProfile(savedProfile ?? DEFAULT_PROFILE);
        setDataReady(true);
        setDataWarning(savedStore === null || savedProfile === null ? 'Saved cloud data was invalid and has been reset.' : '');
      })
      .catch((error) => {
        if (!active) return;
        console.error('Unable to load FitLog cloud data', error);
        setDataWarning('Unable to load your cloud data. Changes will not be saved.');
        setDataReady(false);
      })
      .finally(() => {
        if (active) setDataLoading(false);
      });
    return () => { active = false; };
  }, [uid]);
  useEffect(() => {
    if (!db || !dataReady) return;
    setDoc(doc(db, 'users', uid), { profile, workouts: store })
      .catch((error) => {
        console.error('Unable to save FitLog cloud data', error);
        setDataWarning('Unable to save your cloud data. Check your connection and try again.');
      });
  }, [uid, profile, store, dataReady]);
  useEffect(()=>{const timer=window.setTimeout(()=>setIsBooting(false),420);return()=>window.clearTimeout(timer);},[]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2400);return()=>clearTimeout(t);},[toast]);
  const updateDay = (date:string, patch:Partial<DayEntry>) => setStore(prev=>{
    const nextDay={...emptyDay(),...prev[date],...patch};
    if(Object.prototype.hasOwnProperty.call(patch,'status') && patch.status===undefined) delete nextDay.status;
    return {...prev,[date]:nextDay};
  });
  const setStatusForDate = (date:string, status:Status) => { updateDay(date,{status}); setToast(status==='present'?'Marked as present':status==='missed'?'Marked as missed':'Marked as holiday'); };
  const setStatus = (status:Status) => setStatusForDate(selected,status);
  const resetForm = () => {setMuscle('Chest');setExercise(MUSCLES.Chest[0]);setSets([{weight:'',reps:''},{weight:'',reps:''},{weight:'',reps:''}]);setEntryUnit(profile.unit);setEditing(null);setShowForm(false);};
  const saveExercise = () => {
    if(sets.some(s=>s.weight.trim()===''||s.reps.trim()==='')) {setToast('Please fill in weight and reps for every set');return;}
    if(sets.some(s=>Number(s.weight)<0||Number(s.reps)<=0||!Number.isFinite(Number(s.weight))||!Number.isFinite(Number(s.reps)))) {setToast('Enter valid weight and reps');return;}
    const entry:ExerciseEntry={id:editing||makeId(),muscle,exercise,sets,unit:entryUnit};
    const next=editing?current.exercises.map(e=>e.id===editing?entry:e):[...current.exercises,entry];
    updateDay(selected,{exercises:next,status:'present'});resetForm();setToast(editing?'Exercise updated':'Exercise saved');
  };
  const editExercise = (e:ExerciseEntry) => {setEditing(e.id);setMuscle(e.muscle);setExercise(e.exercise);setSets(e.sets.map(s=>({...s})));setEntryUnit(e.unit||'kg');setShowForm(true);};
  const deleteExercise = (id:string) => {const next=current.exercises.filter(e=>e.id!==id);updateDay(selected,{exercises:next,...(next.length===0?{status:undefined}:{})});setConfirmDelete(null);setToast('Exercise deleted');};
  const changeMuscle=(value:string)=>{setMuscle(value);setExercise(MUSCLES[value][0]);};
  const changeSet=(i:number,key:keyof SetEntry,value:string)=>setSets(prev=>prev.map((s,index)=>index===i?{...s,[key]:value}:s));
  const isFuture=selected>iso(today);

  const exportData = () => {
    try {
      const payload = JSON.stringify({ profile, workouts: store, exportedAt: new Date().toISOString() }, null, 2);
      const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `fitlog-backup-${iso(new Date())}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
      setToast('Your FitLog backup is ready');
    } catch (error) {
      console.error('Unable to export FitLog backup', error);
      setToast('Unable to create the backup. Please try again.');
    }
  };

  return <div className={`app-shell ${profile.darkMode?'dark-mode':''} ${profile.reducedMotion?'reduce-motion':''}`}>
    {(isBooting||dataLoading)&&<div className="boot-screen" aria-label="Loading FitLog"><div className="boot-logo"><Dumbbell size={30}/></div><b>FitLog</b><span>YOUR GYM DIARY</span><div className="boot-progress"><i/></div></div>}
    <Sidebar page={page} onNavigate={setPage} />
    <main className="main-area">
      <Topbar page={page} accountName={accountName} today={today} onOpenProfile={()=>setPage('profile')} onLogout={onLogout} />
      {dataWarning&&<div className="storage-warning" role="alert">{dataWarning}</div>}
      {page==='home'&&<OverviewPage profile={profile} workoutCount={workoutCount} presentCount={presentCount} totalSets={totalSets} todayIso={iso(today)} selected={selected} dates={dates} store={store} parseDate={parseDate} defaultStatusForDate={defaultStatusForDate} onProfileChange={patch=>setProfile(prev=>({...prev,...patch}))} onSelectDate={date=>{setSelected(date);setPage('workout');}} onStatusChange={setStatusForDate} />}
      {page==='workout'&&<DailyWorkoutPage todayIso={iso(today)} selected={selected} current={current} isFuture={isFuture} parseDate={parseDate} formatLongDate={longDate} onStatusChange={setStatus} onOpenForm={()=>{resetForm();setShowForm(true);}} onEditExercise={editExercise} onDeleteExercise={setConfirmDelete} />}
      {page==='progress'&&<ProgressPage workoutCount={workoutCount} presentCount={presentCount} totalSets={totalSets} muscleStats={muscleStats} store={store} formatShortDate={shortDate} formatWeekday={date=>parseDate(date).toLocaleDateString('en-IN',{weekday:'long'})} onOpenDay={date=>{setSelected(date);setPage('workout');}} />}
      {page==='profile'&&<ProfilePage accountName={accountName} email={email} profile={profile} workoutCount={workoutCount} totalSets={totalSets} onProfileChange={patch=>setProfile(prev=>({...prev,...patch}))} onExport={exportData} onClear={()=>{if(confirm('Delete all FitLog workout data from your account?')){setStore({});setToast('All workout data cleared');}}} />}
      <footer className="footer"><span>FitLog <span className="footer-dot">·</span> Made for showing up by Asif Sheikh</span><span>YOUR GYM DIARY</span></footer>
    </main>
    <MobileNav page={page} onNavigate={setPage} />
    {showForm&&<ExerciseFormModal editing={Boolean(editing)} dateLabel={shortDate(selected)} muscle={muscle} exercise={exercise} sets={sets} entryUnit={entryUnit} muscleOptions={MUSCLES} onClose={resetForm} onMuscleChange={changeMuscle} onExerciseChange={setExercise} onSetChange={changeSet} onRemoveSet={index=>setSets(prev=>prev.filter((_,itemIndex)=>itemIndex!==index))} onAddSet={()=>setSets(prev=>[...prev,{weight:'',reps:''}])} onSave={saveExercise} />}
    {confirmDelete&&<DeleteExerciseDialog onCancel={()=>setConfirmDelete(null)} onConfirm={()=>deleteExercise(confirmDelete)} />}
    {toast&&<Toast message={toast} />}
  </div>;
}
export default App;
