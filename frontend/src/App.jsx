import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { ShieldCheck, Wallet, GraduationCap, DoorOpen, ClipboardCheck, RefreshCw } from "lucide-react";
import { getContract, CONTRACT_ADDRESS } from "./contract";

const short = (s) => s ? `${s.slice(0, 6)}...${s.slice(-4)}` : "";
const defaultUri = "https://example.com/metadata/demo.json";

export default function App() {
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [isInstructor, setIsInstructor] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [validAccess, setValidAccess] = useState(false);
  const [balance, setBalance] = useState("0");
  const [studentAddress, setStudentAddress] = useState("");
  const [course, setCourse] = useState("Blockchain Lab");
  const [session, setSession] = useState(new Date().toISOString().slice(0, 10));
  const [days, setDays] = useState("30");
  const [message, setMessage] = useState("Connect MetaMask to begin.");
  const [busy, setBusy] = useState(false);

  async function refresh(c = contract, a = account) {
    if (!c || !a) return;
    try {
      const [owner, reg, instructor, access, bal] = await Promise.all([
        c.owner(), c.registeredStudents(a), c.instructors(a), c.hasValidLabAccess(a), c.balanceOf(a)
      ]);
      setIsOwner(owner.toLowerCase() === a.toLowerCase());
      setIsInstructor(instructor);
      setRegistered(reg);
      setValidAccess(access);
      setBalance(bal.toString());
    } catch (e) { setMessage(e.shortMessage || e.message); }
  }

  async function connect() {
    try {
      if (!window.ethereum) throw new Error("MetaMask not detected. Install the MetaMask browser extension.");
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const c = await getContract(signer);
      setAccount(address); setContract(c);
      await refresh(c, address);
      setMessage("Wallet connected successfully.");
    } catch (e) { setMessage(e.shortMessage || e.message); }
  }

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on?.("accountsChanged", () => { setAccount(""); setContract(null); setMessage("Wallet changed. Connect again."); });
    }
  }, []);

  async function run(action, success) {
    if (!contract) return setMessage("Connect your wallet first.");
    setBusy(true); setMessage("Waiting for wallet confirmation...");
    try {
      const tx = await action();
      setMessage("Transaction submitted. Waiting for confirmation...");
      await tx.wait();
      await refresh();
      setMessage(success);
    } catch (e) { setMessage(e.shortMessage || e.reason || e.message); }
    finally { setBusy(false); }
  }

  const validAddress = (v) => ethers.isAddress(v);
  const ownerActions = isOwner;
  const teachingActions = isOwner || isInstructor;

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-icon"><GraduationCap size={21}/></span> CampusPass</a>
      <button className="connect-btn" onClick={connect}><Wallet size={17}/>{account ? short(account) : "Connect wallet"}</button>
    </header>

    <main>
      <section className="hero">
        <div className="eyebrow"><span className="pulse"/> BLOCKCHAIN CAMPUS IDENTITY</div>
        <h1>Attendance you can <span>trust.</span></h1>
        <p>Issue verifiable NFT attendance records and validate lab access with smart contracts.</p>
        <div className="hero-meta"><span><ShieldCheck size={16}/> On-chain verification</span><span><ClipboardCheck size={16}/> Tamper-resistant records</span></div>
      </section>

      <div className="status-line">
        <div><span className={`status-dot ${account ? "online" : ""}`}/>{account ? `Connected: ${short(account)}` : "Wallet not connected"}</div>
        <button className="refresh-btn" onClick={() => refresh()} disabled={!contract}><RefreshCw size={14}/> Refresh</button>
      </div>

      <section className="stats-grid">
        <article className="stat-card"><span className="stat-label">My NFT badges</span><strong>{balance}</strong><small>Owned by connected wallet</small></article>
        <article className="stat-card"><span className="stat-label">Student status</span><strong className="stat-word">{registered ? "Registered" : "Not registered"}</strong><small>Blockchain student registry</small></article>
        <article className="stat-card"><span className="stat-label">Lab access</span><strong className={`stat-word ${validAccess ? "good" : ""}`}>{validAccess ? "Valid" : "Not valid"}</strong><small>Current wallet access pass</small></article>
      </section>

      <div className="section-heading"><div><span className="eyebrow">CONTROL CENTER</span><h2>Manage campus credentials</h2></div><span className="network-tag">Local / test network</span></div>

      <section className="cards-grid">
        {ownerActions && <article className="action-card">
          <div className="card-icon purple"><GraduationCap/></div><h3>Register student</h3>
          <p>Add a student wallet to the on-chain registry before issuing credentials.</p>
          <label>Student wallet address</label>
          <input value={studentAddress} onChange={e => setStudentAddress(e.target.value)} placeholder="0x..." />
          <button disabled={busy || !validAddress(studentAddress)} onClick={() => run(() => contract.registerStudent(studentAddress), "Student registered.")}>Register student</button>
        </article>}

        {ownerActions && <article className="action-card">
          <div className="card-icon blue"><ShieldCheck/></div><h3>Grant lab access NFT</h3>
          <p>Issue a time-limited lab pass to a registered student.</p>
          <label>Student wallet address</label>
          <input value={studentAddress} onChange={e => setStudentAddress(e.target.value)} placeholder="0x..." />
          <label>Validity (days)</label>
          <input type="number" min="1" max="365" value={days} onChange={e => setDays(e.target.value)} />
          <button disabled={busy || !validAddress(studentAddress) || Number(days) < 1 || Number(days) > 365} onClick={() => run(() => contract.issueLabPass(studentAddress, Number(days), defaultUri), "Lab access NFT issued.")}>Issue lab pass</button>
        </article>}

        {ownerActions && <article className="action-card">
          <div className="card-icon amber"><ClipboardCheck/></div><h3>Authorize instructor</h3>
          <p>Allow a faculty wallet to record attendance for registered students.</p>
          <label>Instructor wallet address</label>
          <input value={studentAddress} onChange={e => setStudentAddress(e.target.value)} placeholder="0x..." />
          <button disabled={busy || !validAddress(studentAddress)} onClick={() => run(() => contract.setInstructor(studentAddress, true), "Instructor authorized.")}>Authorize instructor</button>
        </article>}

        {teachingActions && <article className="action-card">
          <div className="card-icon green"><ClipboardCheck/></div><h3>Record attendance NFT</h3>
          <p>Mint one attendance NFT for a student and a specific course session.</p>
          <label>Student wallet address</label>
          <input value={studentAddress} onChange={e => setStudentAddress(e.target.value)} placeholder="0x..." />
          <label>Course / lab name</label>
          <input value={course} onChange={e => setCourse(e.target.value)} />
          <label>Session ID (date or unique class ID)</label>
          <input value={session} onChange={e => setSession(e.target.value)} />
          <button disabled={busy || !validAddress(studentAddress) || !course.trim() || !session.trim()} onClick={() => run(() => contract.markAttendance(studentAddress, course, session, defaultUri), "Attendance NFT minted.")}>Record attendance</button>
        </article>}

        <article className="action-card access-card">
          <div className="card-icon teal"><DoorOpen/></div><h3>Verify lab access</h3>
          <p>Check whether the connected wallet owns an unexpired lab access NFT.</p>
          <div className={`access-result ${validAccess ? "approved" : "denied"}`}><span className="result-indicator"/><div><strong>{validAccess ? "Access approved" : "Access not approved"}</strong><small>{validAccess ? "A valid lab pass was found." : "No valid lab pass found for this wallet."}</small></div></div>
          <button className="secondary-btn" disabled={!contract || busy} onClick={() => refresh()}>Check again</button>
        </article>
      </section>

      {!account && <div className="notice"><Wallet size={18}/> Connect MetaMask and switch to the local Hardhat network to use the dashboard.</div>}
      {account && !isOwner && !isInstructor && <div className="notice"><ShieldCheck size={18}/> Student view: you can check your NFT balance and lab access. Admin actions are hidden.</div>}
      <div className="message" role="status">{message}</div>
      <footer>CampusPass · Educational demonstration · Smart contract powered</footer>
    </main>
  </div>;
}
