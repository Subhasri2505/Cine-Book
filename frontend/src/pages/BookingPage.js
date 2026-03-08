import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getShow, createBooking } from '../utils/api';
import { toast } from 'react-toastify';

// ─── Step Indicator ───────────────────────────────────────────────────────────
const StepBar = ({ step }) => {
  const steps = ['Select Seats', 'Review', 'Payment', 'Confirmed'];
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', marginBottom:36, gap:0 }}>
      {steps.map((label, i) => {
        const idx = i + 1;
        const done = step > idx;
        const active = step === idx;
        return (
          <React.Fragment key={label}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
              <div style={{
                width:36, height:36, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
                background: done ? '#46d369' : active ? '#E50914' : '#2a2a2a',
                border: `2px solid ${done ? '#46d369' : active ? '#E50914' : '#3a3a3a'}`,
                fontSize:14, fontWeight:700, color:'white', transition:'all 0.3s'
              }}>
                {done ? '✓' : idx}
              </div>
              <span style={{ fontSize:11, color: active ? 'white' : done ? '#46d369' : '#555', fontWeight: active ? 700 : 400, whiteSpace:'nowrap' }}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ height:2, width:60, background: done ? '#46d369' : '#2a2a2a', margin:'0 4px', marginBottom:24, transition:'background 0.3s' }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ─── Seat Map Step ─────────────────────────────────────────────────────────
const SeatStep = ({ show, selectedSeats, onToggle, onNext }) => {
  const rowGroups = [...new Set(show.seats.map(s => s.row))].reduce((acc, row) => {
    acc[row] = show.seats.filter(s => s.row === row);
    return acc;
  }, {});

  const seatStyle = (seat) => {
    const key = `${seat.row}${seat.number}`;
    if (seat.isBooked) return { bg:'#222', border:'#333', cursor:'not-allowed', opacity:0.4 };
    if (selectedSeats.find(s => `${s.row}${s.number}` === key))
      return { bg:'#E50914', border:'#E50914', cursor:'pointer', opacity:1 };
    if (seat.type === 'vip') return { bg:'rgba(245,197,24,0.12)', border:'#f5c518', cursor:'pointer', opacity:1 };
    if (seat.type === 'premium') return { bg:'rgba(139,92,246,0.12)', border:'#8b5cf6', cursor:'pointer', opacity:1 };
    return { bg:'#1c1c1c', border:'#3a3a3a', cursor:'pointer', opacity:1 };
  };

  const total = selectedSeats.reduce((s, seat) => s + seat.price, 0);

  return (
    <div>
      {/* Screen curve */}
      <div style={{ textAlign:'center', marginBottom:36 }}>
        <div style={{
          width:'70%', maxWidth:480, height:8, margin:'0 auto',
          background:'linear-gradient(to right, transparent, rgba(229,9,20,0.6), transparent)',
          borderRadius:'0 0 50% 50%', boxShadow:'0 4px 24px rgba(229,9,20,0.3)'
        }} />
        <p style={{ color:'#555', fontSize:11, letterSpacing:4, textTransform:'uppercase', marginTop:10 }}>All Eyes This Way · Screen</p>
      </div>

      {/* Seat grid */}
      <div style={{ overflowX:'auto', paddingBottom:8 }}>
        {Object.entries(rowGroups).map(([row, seats]) => (
          <div key={row} style={{ display:'flex', alignItems:'center', gap:6, marginBottom:7, justifyContent:'center' }}>
            <span style={{ color:'#444', fontSize:11, fontWeight:700, width:18, textAlign:'right', flexShrink:0 }}>{row}</span>
            <div style={{ display:'flex', gap:5 }}>
              {seats.map(seat => {
                const st = seatStyle(seat);
                const isSelected = !!selectedSeats.find(s => `${s.row}${s.number}` === `${seat.row}${seat.number}`);
                return (
                  <button
                    key={`${seat.row}${seat.number}`}
                    onClick={() => onToggle(seat)}
                    disabled={seat.isBooked}
                    title={`${seat.type.toUpperCase()} · Row ${seat.row}, Seat ${seat.number} · ₹${seat.price}`}
                    style={{
                      width:30, height:30, borderRadius:6, border:`2px solid ${st.border}`,
                      background: st.bg, cursor: st.cursor, opacity: st.opacity,
                      fontSize:9, fontWeight:700, color: isSelected ? 'white' : 'rgba(255,255,255,0.35)',
                      transition:'all 0.15s', flexShrink:0,
                      transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                      boxShadow: isSelected ? '0 0 10px rgba(229,9,20,0.5)' : 'none'
                    }}>
                    {seat.number}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div style={{ display:'flex', gap:20, justifyContent:'center', marginTop:24, flexWrap:'wrap' }}>
        {[
          { bg:'#1c1c1c', border:'#3a3a3a', label:'Regular ₹180' },
          { bg:'rgba(139,92,246,0.12)', border:'#8b5cf6', label:'Premium ₹280' },
          { bg:'rgba(245,197,24,0.12)', border:'#f5c518', label:'VIP ₹400' },
          { bg:'#E50914', border:'#E50914', label:'Selected' },
          { bg:'#222', border:'#333', label:'Booked', opacity:0.4 },
        ].map(l => (
          <div key={l.label} style={{ display:'flex', alignItems:'center', gap:7 }}>
            <div style={{ width:18, height:18, borderRadius:4, background:l.bg, border:`2px solid ${l.border}`, opacity:l.opacity||1 }} />
            <span style={{ fontSize:12, color:'#777' }}>{l.label}</span>
          </div>
        ))}
      </div>

      {/* Sticky bottom bar */}
      <div style={{
        marginTop:32, background:'#141414', borderRadius:14, padding:'18px 24px',
        display:'flex', justifyContent:'space-between', alignItems:'center',
        border:'1px solid #2a2a2a', boxShadow:'0 -4px 24px rgba(0,0,0,0.4)'
      }}>
        <div>
          {selectedSeats.length === 0
            ? <p style={{ color:'#555', fontSize:14 }}>Select your seats above</p>
            : <>
                <p style={{ fontSize:13, color:'#b3b3b3', marginBottom:3 }}>
                  {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''} · {selectedSeats.map(s=>`${s.row}${s.number}`).join(', ')}
                </p>
                <p style={{ fontSize:22, fontWeight:800 }}>₹{total.toLocaleString('en-IN')}</p>
              </>
          }
        </div>
        <button
          onClick={onNext}
          disabled={selectedSeats.length === 0}
          style={{
            background: selectedSeats.length ? '#E50914' : '#333',
            color:'white', border:'none', padding:'13px 32px',
            borderRadius:10, fontSize:15, fontWeight:700, cursor: selectedSeats.length ? 'pointer' : 'not-allowed',
            transition:'all 0.2s'
          }}>
          Review Booking →
        </button>
      </div>
    </div>
  );
};

// ─── Review Step ───────────────────────────────────────────────────────────
const ReviewStep = ({ show, selectedSeats, onBack, onNext }) => {
  const subtotal = selectedSeats.reduce((s, seat) => s + seat.price, 0);
  const convFee = Math.round(subtotal * 0.02);
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + convFee + gst;

  const byType = selectedSeats.reduce((acc, s) => {
    acc[s.type] = acc[s.type] || { count:0, price:s.price };
    acc[s.type].count++;
    return acc;
  }, {});

  return (
    <div style={{ maxWidth:520, margin:'0 auto' }}>
      {/* Movie info card */}
      <div style={{ background:'#141414', borderRadius:14, padding:20, marginBottom:16, display:'flex', gap:16, border:'1px solid #222' }}>
        <img src={show.movie?.poster} alt={show.movie?.title}
          style={{ width:64, height:96, objectFit:'cover', borderRadius:8, flexShrink:0 }}
          onError={e => e.target.style.display='none'} />
        <div>
          <h2 style={{ fontSize:17, fontWeight:700, marginBottom:6 }}>{show.movie?.title}</h2>
          <p style={{ color:'#b3b3b3', fontSize:13, marginBottom:3 }}>
            📅 {new Date(show.date).toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
          </p>
          <p style={{ color:'#b3b3b3', fontSize:13, marginBottom:3 }}>🕐 {show.time}</p>
          <p style={{ color:'#b3b3b3', fontSize:13 }}>🎭 {show.theater} · {show.screen}</p>
        </div>
      </div>

      {/* Seats summary */}
      <div style={{ background:'#141414', borderRadius:14, padding:20, marginBottom:16, border:'1px solid #222' }}>
        <h3 style={{ fontSize:14, fontWeight:700, color:'#b3b3b3', letterSpacing:1, textTransform:'uppercase', marginBottom:14 }}>Seat Details</h3>
        <p style={{ fontSize:13, color:'#888', marginBottom:10 }}>
          💺 {selectedSeats.map(s=>`${s.row}${s.number}`).join(', ')}
        </p>
        {Object.entries(byType).map(([type, { count, price }]) => (
          <div key={type} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderTop:'1px solid #1f1f1f' }}>
            <span style={{ fontSize:14, textTransform:'capitalize' }}>{type} × {count}</span>
            <span style={{ fontSize:14 }}>₹{(price * count).toLocaleString('en-IN')}</span>
          </div>
        ))}
      </div>

      {/* Bill breakdown */}
      <div style={{ background:'#141414', borderRadius:14, padding:20, marginBottom:24, border:'1px solid #222' }}>
        <h3 style={{ fontSize:14, fontWeight:700, color:'#b3b3b3', letterSpacing:1, textTransform:'uppercase', marginBottom:14 }}>Bill Summary</h3>
        {[
          { label:'Subtotal', value:`₹${subtotal.toLocaleString('en-IN')}` },
          { label:'Convenience Fee (2%)', value:`₹${convFee.toLocaleString('en-IN')}` },
          { label:'GST (18%)', value:`₹${gst.toLocaleString('en-IN')}` },
        ].map(row => (
          <div key={row.label} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid #1f1f1f' }}>
            <span style={{ fontSize:14, color:'#b3b3b3' }}>{row.label}</span>
            <span style={{ fontSize:14 }}>{row.value}</span>
          </div>
        ))}
        <div style={{ display:'flex', justifyContent:'space-between', padding:'14px 0 0' }}>
          <span style={{ fontSize:16, fontWeight:700 }}>Total Payable</span>
          <span style={{ fontSize:22, fontWeight:800, color:'#E50914' }}>₹{total.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div style={{ display:'flex', gap:12 }}>
        <button onClick={onBack} style={{ flex:1, background:'transparent', border:'1px solid #3a3a3a', color:'white', padding:'13px', borderRadius:10, fontSize:14, fontWeight:600, cursor:'pointer' }}>← Back</button>
        <button onClick={() => onNext(total, convFee, gst)} style={{ flex:2, background:'#E50914', border:'none', color:'white', padding:'13px', borderRadius:10, fontSize:15, fontWeight:700, cursor:'pointer' }}>
          Proceed to Payment →
        </button>
      </div>
    </div>
  );
};

// ─── Payment Step ──────────────────────────────────────────────────────────
const CARD_ICONS = {
  visa: '💳', mastercard: '💳', amex: '💳', upi: '📱', netbanking: '🏦', wallet: '👛'
};

const PaymentStep = ({ total, show, selectedSeats, onBack, onSuccess, convFee, gst }) => {
  const [method, setMethod] = useState('card');
  const [processing, setProcessing] = useState(false);
  const [card, setCard] = useState({ number:'', name:'', expiry:'', cvv:'' });
  const [upiId, setUpiId] = useState('');
  const [bank, setBank] = useState('');
  const [cardType, setCardType] = useState('');
  const [step, setStep] = useState('form'); // form | processing | otp
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const detectCard = (num) => {
    const n = num.replace(/\s/g,'');
    if (n.startsWith('4')) setCardType('VISA');
    else if (n.startsWith('5')) setCardType('MASTERCARD');
    else if (n.startsWith('37') || n.startsWith('34')) setCardType('AMEX');
    else setCardType('');
  };

  const formatCard = (val) => {
    const num = val.replace(/\D/g,'').slice(0,16);
    return num.replace(/(.{4})/g,'$1 ').trim();
  };

  const formatExpiry = (val) => {
    const num = val.replace(/\D/g,'').slice(0,4);
    return num.length > 2 ? num.slice(0,2) + '/' + num.slice(2) : num;
  };

  const simulatePayment = async () => {
    if (method === 'card') {
      const raw = card.number.replace(/\s/g,'');
      if (raw.length < 16) { toast.error('Enter a valid 16-digit card number'); return; }
      if (!card.name.trim()) { toast.error('Enter cardholder name'); return; }
      if (card.expiry.length < 5) { toast.error('Enter valid expiry date'); return; }
      if (card.cvv.length < 3) { toast.error('Enter valid CVV'); return; }
    } else if (method === 'upi') {
      if (!upiId.includes('@')) { toast.error('Enter a valid UPI ID (e.g. name@upi)'); return; }
    } else if (method === 'netbanking') {
      if (!bank) { toast.error('Select your bank'); return; }
    }

    // Simulate OTP for card
    if (method === 'card' && !otpSent) {
      setOtpSent(true);
      setStep('otp');
      toast.info('OTP sent to your registered mobile number');
      return;
    }

    if (step === 'otp' && otp.length < 6) {
      toast.error('Enter the 6-digit OTP');
      return;
    }

    setProcessing(true);
    setStep('processing');

    // Simulate network delay
    await new Promise(r => setTimeout(r, 2200));

    try {
      await onSuccess();
    } catch {
      setProcessing(false);
      setStep('form');
      toast.error('Payment failed. Please try again.');
    }
  };

  const methods = [
    { id:'card', label:'Credit / Debit Card', icon:'💳' },
    { id:'upi', label:'UPI', icon:'📱' },
    { id:'netbanking', label:'Net Banking', icon:'🏦' },
    { id:'wallet', label:'Wallets', icon:'👛' },
  ];

  const banks = ['State Bank of India','HDFC Bank','ICICI Bank','Axis Bank','Kotak Mahindra Bank','Punjab National Bank','Bank of Baroda'];
  const wallets = ['Paytm','PhonePe','Amazon Pay','Google Pay','Mobikwik'];

  if (step === 'processing') {
    return (
      <div style={{ textAlign:'center', padding:'60px 20px' }}>
        <div style={{
          width:72, height:72, borderRadius:'50%',
          border:'4px solid #2a2a2a', borderTopColor:'#E50914',
          animation:'spin 0.9s linear infinite', margin:'0 auto 24px'
        }} />
        <style>{`@keyframes spin { to { transform:rotate(360deg) } }`}</style>
        <h2 style={{ fontSize:22, fontWeight:700, marginBottom:8 }}>Processing Payment</h2>
        <p style={{ color:'#b3b3b3' }}>Please wait, do not refresh or go back...</p>
        <p style={{ color:'#555', fontSize:13, marginTop:8 }}>Securing transaction · ₹{total.toLocaleString('en-IN')}</p>
      </div>
    );
  }

  if (step === 'otp') {
    return (
      <div style={{ maxWidth:420, margin:'0 auto', textAlign:'center' }}>
        <div style={{ fontSize:52, marginBottom:16 }}>📲</div>
        <h2 style={{ fontSize:22, fontWeight:700, marginBottom:8 }}>OTP Verification</h2>
        <p style={{ color:'#b3b3b3', marginBottom:8 }}>We sent a 6-digit OTP to your registered mobile</p>
        <p style={{ color:'#555', fontSize:13, marginBottom:28 }}>Valid for 10 minutes</p>

        <div style={{ display:'flex', gap:10, justifyContent:'center', marginBottom:24 }}>
          {[...Array(6)].map((_, i) => (
            <input key={i} type="text" maxLength={1}
              value={otp[i] || ''}
              onChange={e => {
                const val = e.target.value.replace(/\D/g,'');
                const newOtp = otp.split('');
                newOtp[i] = val;
                setOtp(newOtp.join(''));
                if (val && e.target.nextSibling) e.target.nextSibling.focus();
              }}
              style={{
                width:48, height:56, textAlign:'center', fontSize:22, fontWeight:700,
                background:'#1f1f1f', border:`2px solid ${otp[i] ? '#E50914' : '#3a3a3a'}`,
                borderRadius:10, color:'white'
              }} />
          ))}
        </div>

        <button onClick={simulatePayment} disabled={otp.length < 6}
          style={{
            width:'100%', background: otp.length >= 6 ? '#E50914' : '#333',
            border:'none', color:'white', padding:'14px', borderRadius:10,
            fontSize:16, fontWeight:700, cursor: otp.length >= 6 ? 'pointer' : 'not-allowed', marginBottom:16
          }}>
          Verify & Pay ₹{total.toLocaleString('en-IN')}
        </button>

        <button onClick={() => { setStep('form'); setOtp(''); setOtpSent(false); }} style={{ background:'none', border:'none', color:'#b3b3b3', fontSize:13, cursor:'pointer' }}>
          ← Change payment details
        </button>
        <br />
        <button onClick={() => { setOtp(''); toast.info('OTP resent'); }} style={{ background:'none', border:'none', color:'#E50914', fontSize:13, cursor:'pointer', marginTop:8 }}>
          Resend OTP
        </button>
      </div>
    );
  }

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:24, alignItems:'start' }}>
      {/* Left: payment form */}
      <div>
        {/* Secure badge */}
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20, padding:'10px 16px', background:'rgba(70,211,105,0.08)', border:'1px solid rgba(70,211,105,0.2)', borderRadius:8 }}>
          <span style={{ fontSize:16 }}>🔒</span>
          <span style={{ fontSize:13, color:'#46d369', fontWeight:600 }}>100% Secure Payments · 256-bit SSL Encrypted</span>
        </div>

        {/* Method tabs */}
        <div style={{ display:'flex', gap:0, marginBottom:24, background:'#0d0d0d', borderRadius:10, padding:4, border:'1px solid #2a2a2a' }}>
          {methods.map(m => (
            <button key={m.id} onClick={() => setMethod(m.id)} style={{
              flex:1, padding:'10px 6px', background: method === m.id ? '#E50914' : 'transparent',
              border:'none', color: method === m.id ? 'white' : '#888',
              borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer', transition:'all 0.2s',
              display:'flex', flexDirection:'column', alignItems:'center', gap:3
            }}>
              <span style={{ fontSize:18 }}>{m.icon}</span>
              <span style={{ fontSize:10 }}>{m.label}</span>
            </button>
          ))}
        </div>

        {/* Card form */}
        {method === 'card' && (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div>
              <label style={{ display:'block', fontSize:12, color:'#888', marginBottom:6, fontWeight:600 }}>CARD NUMBER</label>
              <div style={{ position:'relative' }}>
                <input value={card.number} onChange={e => {
                    const fmt = formatCard(e.target.value);
                    setCard(p => ({...p, number:fmt}));
                    detectCard(fmt);
                  }}
                  placeholder="1234 5678 9012 3456" maxLength={19}
                  style={{ paddingRight:80, letterSpacing:2, fontSize:16 }} />
                {cardType && <span style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', fontSize:11, fontWeight:800, color:'#f5c518', letterSpacing:1 }}>{cardType}</span>}
              </div>
            </div>
            <div>
              <label style={{ display:'block', fontSize:12, color:'#888', marginBottom:6, fontWeight:600 }}>CARDHOLDER NAME</label>
              <input value={card.name} onChange={e => setCard(p => ({...p, name:e.target.value.toUpperCase()}))}
                placeholder="AS ON CARD" style={{ letterSpacing:1 }} />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <div>
                <label style={{ display:'block', fontSize:12, color:'#888', marginBottom:6, fontWeight:600 }}>EXPIRY DATE</label>
                <input value={card.expiry} onChange={e => setCard(p => ({...p, expiry:formatExpiry(e.target.value)}))}
                  placeholder="MM/YY" maxLength={5} />
              </div>
              <div>
                <label style={{ display:'block', fontSize:12, color:'#888', marginBottom:6, fontWeight:600 }}>CVV</label>
                <input value={card.cvv} onChange={e => setCard(p => ({...p, cvv:e.target.value.replace(/\D/g,'').slice(0,4)}))}
                  placeholder="•••" type="password" maxLength={4} />
              </div>
            </div>
            <div style={{ display:'flex', gap:20, padding:'12px 0', borderTop:'1px solid #1f1f1f', marginTop:4 }}>
              {['visa','mastercard','rupay','amex'].map(b => (
                <div key={b} style={{ background:'#1f1f1f', borderRadius:6, padding:'4px 10px', fontSize:11, color:'#b3b3b3', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>{b}</div>
              ))}
            </div>
          </div>
        )}

        {/* UPI form */}
        {method === 'upi' && (
          <div>
            <label style={{ display:'block', fontSize:12, color:'#888', marginBottom:6, fontWeight:600 }}>UPI ID</label>
            <input value={upiId} onChange={e => setUpiId(e.target.value)}
              placeholder="yourname@upi" />
            <p style={{ color:'#555', fontSize:12, marginTop:8 }}>
              Supported: Google Pay, PhonePe, Paytm, BHIM, Amazon Pay
            </p>
            <div style={{ display:'flex', gap:10, marginTop:16, flexWrap:'wrap' }}>
              {['GPay','PhonePe','Paytm','BHIM'].map(app => (
                <button key={app} onClick={() => setUpiId(`yourname@${app.toLowerCase()}`)} style={{
                  background:'#1f1f1f', border:'1px solid #2a2a2a', color:'#b3b3b3',
                  padding:'8px 16px', borderRadius:8, fontSize:13, cursor:'pointer'
                }}>{app}</button>
              ))}
            </div>
          </div>
        )}

        {/* Net Banking */}
        {method === 'netbanking' && (
          <div>
            <label style={{ display:'block', fontSize:12, color:'#888', marginBottom:10, fontWeight:600 }}>SELECT YOUR BANK</label>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {banks.map(b => (
                <button key={b} onClick={() => setBank(b)} style={{
                  background: bank === b ? 'rgba(229,9,20,0.1)' : '#141414',
                  border: `1px solid ${bank === b ? '#E50914' : '#2a2a2a'}`,
                  color: bank === b ? 'white' : '#b3b3b3',
                  padding:'12px 16px', borderRadius:8, fontSize:14, cursor:'pointer',
                  textAlign:'left', transition:'all 0.15s', display:'flex', alignItems:'center', gap:10
                }}>
                  <span style={{ fontSize:18 }}>🏦</span> {b}
                  {bank === b && <span style={{ marginLeft:'auto', color:'#E50914' }}>✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Wallets */}
        {method === 'wallet' && (
          <div>
            <label style={{ display:'block', fontSize:12, color:'#888', marginBottom:10, fontWeight:600 }}>SELECT WALLET</label>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              {wallets.map(w => (
                <button key={w} onClick={() => setBank(w)} style={{
                  background: bank === w ? 'rgba(229,9,20,0.1)' : '#141414',
                  border: `1px solid ${bank === w ? '#E50914' : '#2a2a2a'}`,
                  color: bank === w ? 'white' : '#b3b3b3',
                  padding:'14px', borderRadius:8, fontSize:14, cursor:'pointer',
                  transition:'all 0.15s', fontWeight:600
                }}>
                  {w}
                  {bank === w && ' ✓'}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right: order summary */}
      <div>
        <div style={{ background:'#141414', borderRadius:14, padding:20, border:'1px solid #222', position:'sticky', top:20 }}>
          <h3 style={{ fontSize:14, fontWeight:700, color:'#888', letterSpacing:1, textTransform:'uppercase', marginBottom:16 }}>Order Summary</h3>
          <div style={{ display:'flex', gap:12, marginBottom:16, paddingBottom:16, borderBottom:'1px solid #1f1f1f' }}>
            <img src={show.movie?.poster} alt="" style={{ width:48, borderRadius:6 }} onError={e=>e.target.style.display='none'} />
            <div>
              <p style={{ fontSize:14, fontWeight:700 }}>{show.movie?.title}</p>
              <p style={{ color:'#888', fontSize:12 }}>{show.time} · {show.theater}</p>
            </div>
          </div>
          <p style={{ color:'#888', fontSize:12, marginBottom:12 }}>
            {selectedSeats.map(s=>`${s.row}${s.number}`).join(', ')} · {selectedSeats.length} ticket{selectedSeats.length>1?'s':''}
          </p>
          {[
            { label:'Tickets', value: selectedSeats.reduce((s,seat)=>s+seat.price,0) },
            { label:'Convenience Fee', value: convFee },
            { label:'GST', value: gst },
          ].map(r => (
            <div key={r.label} style={{ display:'flex', justifyContent:'space-between', fontSize:13, padding:'5px 0', color:'#b3b3b3' }}>
              <span>{r.label}</span><span>₹{r.value.toLocaleString('en-IN')}</span>
            </div>
          ))}
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:17, fontWeight:800, padding:'14px 0 0', borderTop:'1px solid #2a2a2a', marginTop:8 }}>
            <span>Total</span><span style={{ color:'#E50914' }}>₹{total.toLocaleString('en-IN')}</span>
          </div>

          <button onClick={simulatePayment} disabled={processing} style={{
            width:'100%', marginTop:20, background:'#E50914', border:'none', color:'white',
            padding:'15px', borderRadius:10, fontSize:16, fontWeight:700, cursor:'pointer',
            transition:'all 0.2s'
          }}>
            🔒 Pay ₹{total.toLocaleString('en-IN')}
          </button>
          <p style={{ color:'#444', fontSize:11, textAlign:'center', marginTop:10 }}>
            By paying, you agree to our Terms & Conditions
          </p>
        </div>

        <button onClick={onBack} style={{ width:'100%', marginTop:12, background:'transparent', border:'1px solid #3a3a3a', color:'#888', padding:'11px', borderRadius:10, fontSize:13, cursor:'pointer' }}>
          ← Change Seats
        </button>
      </div>
    </div>
  );
};

// ─── Main Booking Page ─────────────────────────────────────────────────────
const BookingPage = () => {
  const { showId } = useParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [totals, setTotals] = useState({ total:0, convFee:0, gst:0 });

  useEffect(() => {
    getShow(showId).then(r => setShow(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [showId]);

  const toggleSeat = (seat) => {
    if (seat.isBooked) return;
    const key = `${seat.row}${seat.number}`;
    const exists = selectedSeats.find(s => `${s.row}${s.number}` === key);
    if (exists) {
      setSelectedSeats(prev => prev.filter(s => `${s.row}${s.number}` !== key));
    } else {
      if (selectedSeats.length >= 8) { toast.warn('Max 8 seats per booking'); return; }
      setSelectedSeats(prev => [...prev, seat]);
    }
  };

  const handlePaymentSuccess = async () => {
    try {
      const { data } = await createBooking({ showId, selectedSeats });
      toast.success('Payment successful! Booking confirmed 🎉');
      navigate(`/bookings/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
      throw err;
    }
  };

  if (loading) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh' }}>
      <div className="spinner" />
      <p style={{ color:'#555', marginTop:16 }}>Loading show details...</p>
    </div>
  );

  if (!show) return (
    <div style={{ textAlign:'center', padding:'80px 20px', color:'#b3b3b3' }}>
      <div style={{ fontSize:48, marginBottom:16 }}>😕</div>
      <p style={{ fontSize:18 }}>Show not found</p>
    </div>
  );

  return (
    <div style={{ padding:'36px 5% 60px', minHeight:'100vh' }}>
      <div style={{ maxWidth: step === 3 ? 960 : 800, margin:'0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:6 }}>
            <img src={show.movie?.poster} alt="" style={{ width:40, borderRadius:6 }} onError={e=>e.target.style.display='none'} />
            <div>
              <h1 style={{ fontSize:20, fontWeight:800 }}>{show.movie?.title}</h1>
              <p style={{ color:'#666', fontSize:13 }}>
                {new Date(show.date).toLocaleDateString('en-IN',{weekday:'short', day:'numeric', month:'short'})} · {show.time} · {show.theater}
              </p>
            </div>
          </div>
        </div>

        {/* Step bar */}
        <StepBar step={step} />

        {/* Step content */}
        {step === 1 && (
          <SeatStep
            show={show}
            selectedSeats={selectedSeats}
            onToggle={toggleSeat}
            onNext={() => setStep(2)}
          />
        )}

        {step === 2 && (
          <ReviewStep
            show={show}
            selectedSeats={selectedSeats}
            onBack={() => setStep(1)}
            onNext={(total, convFee, gst) => { setTotals({total, convFee, gst}); setStep(3); }}
          />
        )}

        {step === 3 && (
          <PaymentStep
            total={totals.total}
            convFee={totals.convFee}
            gst={totals.gst}
            show={show}
            selectedSeats={selectedSeats}
            onBack={() => setStep(2)}
            onSuccess={handlePaymentSuccess}
          />
        )}
      </div>
    </div>
  );
};

export default BookingPage;
