import { useEffect, useState } from 'react'
import './App.css'
import NaverMap from './components/NaverMap.jsx'

// ============ Config ============
const NAVER_BOOKING = 'https://booking.naver.com/booking/13/bizes/1631966'
const NAVER_TALK = 'http://talk.naver.com/WNM1IN0'
const NAVER_REVIEW = 'https://naver.me/GkIKsjEa'
const TEL = '051-802-1436'
const CLINIC = {
  name: '모린의원',
  address: '부산광역시 부산진구 새싹로14번길 14 M메디컬빌딩 6층',
  searchQuery: '모린의원 부산',
}

// 이벤트 마감일 (해당 월의 마지막 날 자동 계산)
const getEndOfMonth = () => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
}
const EVENT_END = getEndOfMonth()

// ============ Hooks ============
function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && e.target.classList.add('revealed'))
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
}

function useCountdown(target) {
  const [remain, setRemain] = useState(() => Math.max(0, target - Date.now()))
  useEffect(() => {
    const id = setInterval(() => setRemain(Math.max(0, target - Date.now())), 1000)
    return () => clearInterval(id)
  }, [target])
  const days = Math.floor(remain / 86400000)
  const hours = Math.floor((remain % 86400000) / 3600000)
  const mins = Math.floor((remain % 3600000) / 60000)
  const secs = Math.floor((remain % 60000) / 1000)
  return { days, hours, mins, secs, ended: remain === 0 }
}

// ============ Tracking helper ============
const track = (name, props = {}) => {
  if (typeof window === 'undefined') return
  // GTM
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event: name, ...props })
  // Meta Pixel
  if (window.fbq) window.fbq('track', name === 'reservation_click' ? 'Schedule' : 'Lead', props)
  // Naver
  if (window.wcs) {
    window.wcs.event = window.wcs.event || function () {}
    try { window.wcs.event(name) } catch (e) {}
  }
}

// 문의 내용을 서버리스 프록시(/api/lead) → Apps Script → 구글 시트로 전송.
// 실패하거나 미설정이어도 사용자 흐름(톡톡 연결)을 막지 않도록 fire-and-forget.
const sendLead = (data) => {
  if (typeof window === 'undefined') return
  try {
    const payload = JSON.stringify({ ...data, page: window.location?.href || '' })
    fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {})
  } catch (e) {
    // 무시: 접수 전송 실패가 폼 동작을 깨지 않도록
  }
}

// ============ App ============
function App() {
  useScrollReveal()
  const cd = useCountdown(EVENT_END.getTime())
  const [scrolled, setScrolled] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [form, setForm] = useState({ name: '', phone: '', area: '얼굴', preferred: '평일 오후' })
  const [formSubmitted, setFormSubmitted] = useState(false)

  // Exit Intent (이탈 방지) 관련 상태
  const [showExitPopup, setShowExitPopup] = useState(false)
  const [exitForm, setExitForm] = useState({ name: '', phone: '', area: '얼굴 (남성 수염/여성 솜털)' })
  const [exitSubmitted, setExitSubmitted] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    // 모바일 뒤로가기 가로채기 (popstate) - 모바일 브라우저 환경에서만 동작하게 제어
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    if (!isMobile) return

    window.history.pushState({ entry: true }, '')
    const handlePopState = (e) => {
      const hasSeen = sessionStorage.getItem('hasSeenExitPopup')
      if (!hasSeen) {
        // 이탈 방지 팝업을 띄우고 히스토리를 하나 더 밀어넣어 유저가 즉시 뒤로 나가지 않게 함
        setShowExitPopup(true)
        sessionStorage.setItem('hasSeenExitPopup', 'true')
        window.history.pushState({ entry: true }, '')
      }
    }
    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  const submitForm = (e) => {
    e.preventDefault()
    track('form_submit', { area: form.area })
    // 구글 시트로 접수 (실패해도 톡톡 연결은 진행)
    sendLead({
      type: 'consult',
      name: form.name,
      phone: form.phone,
      area: form.area,
      preferred: form.preferred,
      source: 'landing',
    })
    const msg = encodeURIComponent(`[모린의원 상담 신청]\n이름: ${form.name}\n연락처: ${form.phone}\n관심 부위: ${form.area}\n희망 일정: ${form.preferred}`)
    setFormSubmitted(true)
    setTimeout(() => {
      window.open(`${NAVER_TALK}?ref=landing&msg=${msg}`, '_blank')
    }, 800)
  }

  const submitExitForm = (e) => {
    e.preventDefault()
    track('exit_form_submit', { area: exitForm.area })
    sendLead({
      type: 'exit',
      name: exitForm.name,
      phone: exitForm.phone,
      area: exitForm.area,
      source: 'exit_popup',
    })
    const msg = encodeURIComponent(`[모린의원 이탈방지 혜택신청]\n이름: ${exitForm.name}\n연락처: ${exitForm.phone}\n관심 부위: ${exitForm.area}`)
    setExitSubmitted(true)
    sessionStorage.setItem('hasSeenExitPopup', 'true')
    setTimeout(() => {
      window.open(`${NAVER_TALK}?ref=exit_landing&msg=${msg}`, '_blank')
      setShowExitPopup(false)
    }, 1000)
  }

  return (
    <>
      {/* Header */}
      <header className={`top-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="header-inner">
          <a href="#" className="logo">
            <img src="/morine/morine-logo-white.png" alt="MORINE" className="logo-img" />
          </a>
          <nav className="header-nav">
            <a href="#why">왜 모린인가</a>
            <a href="#equipment">장비·의료진</a>
            <a href="#pricing">가격</a>
            <a href="#location">오시는길</a>
          </nav>
          <a 
            href={NAVER_BOOKING} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="header-cta"
            onClick={() => track('reservation_click', { from: 'header' })}
          >예약하기</a>
        </div>
      </header>

      {/* ========== HERO ========== */}
      <section className="hero">
        <div className="hero-bg">
          <img src="/morine/6CbXI7tdp.jpg" alt="" />
          <div className="hero-gradient"></div>
        </div>

        <div className="hero-watermark">MORINE</div>

        <div className="hero-content">
          <p className="hero-eyebrow">디테일이 만드는 제모 경험</p>
          <p className="hero-eng-italic">Defined by Detail.</p>

          <h1 className="hero-title">
            <span className="hero-clinic">모린의원</span><br/>
            <span className="hero-sub-line">레이저 제모</span>
          </h1>

          <p className="hero-tagline">
            정교한 시술이<br/>
            당신만의 깨끗한 일상을 만듭니다.
          </p>

        </div>

        <div className="hero-trust-bar">
          <div className="trust-item"><b>3<small>대</small></b><span>젠틀맥스 프로 플러스</span></div>
          <div className="trust-item"><b>2<small>분</small></b><span>서면역 13번출구 도보</span></div>
        </div>
      </section>

      {/* Connector */}
      <div className="connector"><span className="dot"></span><span className="line"></span></div>

      {/* ========== S1-1. Treatment Rhythm Plan ========== */}
      <section className="section rhythm-plan">
        <div className="rhythm-bg-word">RHYTHM</div>
        <div className="container">
          <div className="rhythm-head reveal">
            <p className="kicker gold">TREATMENT RHYTHM</p>
            <h2>
              제모는 한 번의 시술보다<br/>
              <strong>털이 자라는 리듬을</strong><br/>
              <strong>맞추는 과정</strong>입니다
            </h2>
          </div>

          <div className="rhythm-list reveal">
            <article className="rhythm-row">
              <div className="rhythm-media has-image">
                <img src="/morine/TYPE%2001.png" alt="남성 수염 레이저 제모 시술" />
              </div>
              <div className="rhythm-copy">
                <p className="type">TYPE 01.</p>
                <h3>굵고 빠르게 자라는 털은 강도와 주기 조절</h3>
              </div>
            </article>

            <article className="rhythm-row reverse">
              <div className="rhythm-media has-image">
                <img src="/morine/TYPE%2002.png" alt="겨드랑이 잔털 레이저 제모" />
              </div>
              <div className="rhythm-copy">
                <p className="type">TYPE 02.</p>
                <h3>얇은 털·잔털은 더 촘촘한 레이저 조사</h3>
              </div>
            </article>
          </div>
        </div>
      </section>
      <div className="connector connector-dark"><span className="dot"></span><span className="line"></span></div>

      {/* ========== S2. 가격 (풀노출) ========== */}
      <section className="section pricing" id="pricing">
        <div className="container">
          <div className="section-header reveal">
            <p className="eyebrow">MORINE EVENT</p>
            <h2 className="serif-mix">
              이 달의 <em>프로모션</em> 가격
            </h2>
            <p className="price-disclaimer-top">* 남성수염 마취크림 · 진정크림 · 쿨링 모두 포함 (추가비용 0원)</p>
          </div>

          {/* 전체 가격표 - 1회 체험가 */}
          <div className="price-tables reveal">
            <div className="price-block">
              <h3 className="price-title">
                <span className="price-icon">♂</span>
                남성 제모 1회 체험가
              </h3>
              <table className="price-table">
                <thead>
                  <tr><th>부위</th><th className="hide-sm">구성</th><th>1회 정상가</th><th>1회 체험가</th></tr>
                </thead>
                <tbody>
                  <tr className="row-hot"><td><strong>하관 전체</strong> <span className="hot">HOT</span></td><td className="hide-sm">인중 + 앞턱 + 아래턱 + 볼 + 구레나룻</td><td><s>117,000원</s></td><td><strong>59,000원</strong></td></tr>
                  <tr className="row-hot"><td><strong>눈밑 전체</strong> <span className="hot">HOT</span></td><td className="hide-sm">하관전체 + 눈가 + 목젖 윗부분</td><td><s>137,000원</s></td><td><strong>69,000원</strong></td></tr>
                  <tr><td>하관 소형</td><td className="hide-sm">인중 + 앞턱 + 아래턱 일부</td><td><s>77,000원</s></td><td><strong>39,000원</strong></td></tr>
                  <tr><td>브라질리언</td><td className="hide-sm">성기 + 항문 + 회음부</td><td><s>160,000원</s></td><td><strong>79,000원</strong></td></tr>
                </tbody>
              </table>
            </div>

            <div className="price-block">
              <h3 className="price-title">
                <span className="price-icon">♀</span>
                여성 제모 1회 체험가
              </h3>
              <table className="price-table">
                <thead>
                  <tr><th>부위</th><th className="hide-sm">구성</th><th>1회 정상가</th><th>1회 체험가</th></tr>
                </thead>
                <tbody>
                  <tr><td>겨드랑이</td><td className="hide-sm">양 겨드랑이 전체</td><td><s>25,000원</s></td><td><strong>15,000원</strong></td></tr>
                  <tr className="row-hot"><td><strong>팔 전체 (손 포함)</strong> <span className="hot">HOT</span></td><td className="hide-sm">팔 상완 + 하완 + 손등 + 손가락</td><td><s>120,000원</s></td><td><strong>69,000원</strong></td></tr>
                  <tr><td>종아리 + 무릎</td><td className="hide-sm">무릎 포함 종아리 전체</td><td><s>70,000원</s></td><td><strong>41,000원</strong></td></tr>
                  <tr className="row-hot"><td><strong>브라질리언</strong> <span className="hot">HOT</span></td><td className="hide-sm">성기 + 항문 + 회음부</td><td><s>130,000원</s></td><td><strong>79,000원</strong></td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <p className="price-disclaimer">* 표기되지 않은 부위는 전화/톡톡으로 문의 부탁드립니다.</p>

          <div className="price-cta-row reveal">
            <a 
              href={NAVER_BOOKING} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-primary btn-large"
              onClick={() => track('reservation_click', { from: 'pricing' })}
            >네이버 예약하기</a>
            <a 
              href={NAVER_TALK} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-line btn-large"
              onClick={() => track('chat_click', { from: 'pricing' })}
            >톡톡으로 가격 문의</a>
            <a href={`tel:${TEL.replace(/-/g,'')}`} className="btn btn-line btn-large">전화상담 {TEL}</a>
          </div>
        </div>
      </section>

      {/* ========== S4. Defined by Detail (5 values) ========== */}
      <section className="section detail" id="why">
        <div className="watermark watermark-light">디테일</div>
        <div className="container">
          <div className="section-header reveal">
            <p className="kicker gold">DEFINED BY DETAIL</p>
            <p className="eng-italic light">The way Morine cares.</p>
            <h2 className="huge-kor light">기록하고, 살피고,<br/><em className="gold">다음 회차에 반영합니다</em></h2>
            <p className="lead-sub light">같은 부위라도 피부와 털의 반응은 다르기 때문에<br/>모린은 매 회차의 디테일을 남깁니다.</p>
          </div>
          <div className="why-grid detail-cards">
            {[
              {n:'01', t:'Customized', l:'맞춤형', d:['시술 후 개인별 시술 레포트 제공.', '레이저 세기를 기록하고 반응을 확인해 맞춤형으로 시술합니다.'], img:'/morine/6CrFE4uyS.png'},
              {n:'02', t:'Privacy', l:'프라이버시', d:['리클라이너 대기실부터 시술실까지 항상 1인 공간.', '세심한 쉐이빙 서비스도 준비됩니다.'], img:'/morine/6CJad1w9N.jpg'},
              {n:'03', t:'Rest', l:'휴식', d:['바디제모를 위한 전용 샤워실,', '긴장을 녹여 줄 원내 카페 음료까지 준비됩니다.'], img:'/morine/6BebpRMSd.jpg'},
              {n:'04', t:'Clean', l:'깨끗함', d:['UV살균된 1인 1팁 사용으로 위생적인 시술.', '환풍·공기청정기로 탄 냄새와 연기를 최소화합니다.'], img:'/morine/6DzJ_fp-f.png'},
              {n:'05', t:'Prompt', l:'신속함', d:['100% 예약제로 필요하신 시술만 빠르게.', '부담스런 상담이나 추가 결제 권유는 모린에 없습니다.'], img:'/morine/6Bebqig1z.jpg'},
            ].map((item, i) => (
              <div className="why-card reveal" key={i} style={{transitionDelay: `${i*0.06}s`}}>
                <div className="why-img"><img src={item.img} alt={item.l} /></div>
                <div className="why-body">
                  <span className="detail-num">{item.n}</span>
                  <h3>{item.t}</h3>
                  <p className="detail-label">[ {item.l} ]</p>
                  <div className="detail-desc">
                    {item.d.map((line, j) => (
                      <p key={j}>{line}</p>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="connector"><span className="dot"></span><span className="line"></span></div>

      {/* ========== S5. Equipment + Doctor (combined) ========== */}
      <section className="section equipment" id="equipment">
        <div className="watermark">장비</div>
        <div className="container">
          <div className="section-header reveal">
            <p className="kicker">EQUIPMENT & DOCTOR</p>
            <p className="eng-italic">Three Devices, One Standard.</p>
            <h2 className="huge-kor">장비는 3대,<br/><em>설정은 1:1로</em></h2>
            <p className="lead-sub">젠틀맥스 프로 플러스를 충분히 확보하고<br/>피부와 모질에 맞춰 에너지 값을 조정합니다.</p>
          </div>

          {/* Equipment */}
          <div className="eq-hero reveal">
            <div className="eq-image">
              <img src="/morine/6CrEBjN2z.jpg" alt="GentleMax Pro Plus" />
              <div className="eq-image-badge">CANDELA · 정품 인증</div>
            </div>
            <div className="eq-text">
              <p className="eyebrow-sm">GENTLEMAX PRO PLUS</p>
              <p className="eq-name-ko">젠틀맥스 프로 플러스</p>
              <h3 className="serif-mix">프리미엄 제모 레이저, <em>3대 도입</em></h3>
              <p className="eq-desc">비용을 아끼기 위해 타협하지 않습니다. 3대를 구비해 대기 없는 맞춤형 시술을 제공합니다.</p>
            </div>
          </div>

          {/* Equipment 5 features */}
          <div className="eq-feats reveal">
            {[
              {t:'강력해진 출력', d:'기존 모델 대비 38% 향상으로 깊은 모낭까지 파괴'},
              {t:'2ms 펄스 폭', d:'얇은 털부터 굵은 털까지 깔끔하게 제거'},
              {t:'DCD 가스 쿨링', d:'화상 방지·통증 최소화 시스템'},
              {t:'다양한 스팟 사이즈', d:'눈썹·헤어라인 좁은 부위까지 섬세하게'},
              {t:'빠른 시술 속도', d:'열 스트레스로 인한 트러블 사전 방지'},
            ].map((f, i) => (
              <div className="eq-feat" key={i}>
                <span className="ef-num serif italic">{String(i+1).padStart(2,'0')}</span>
                <h4>{f.t}</h4>
                <p>{f.d}</p>
              </div>
            ))}
          </div>

          {/* Doctor */}
          <div className="doctor reveal">
            <div className="doctor-photo">
              <img src="/morine/6BAk_UaGB.png" alt="이후상 원장" />
            </div>
            <div className="doctor-info">
              <p className="eyebrow-sm">DIRECTOR</p>
              <h3>이후상 <span className="serif italic">Lee Hu Sang</span></h3>
              <p className="doctor-tag">대표원장 · 제모 중점진료</p>
              <ul className="doctor-list">
                <li>고신대학교 의과대학 졸업</li>
                <li>현 / 모린의원 원장</li>
                <li>전 / 플랜유의원 원장</li>
                <li>전 / 하프의원 인천점 원장</li>
                <li>전 / 뷰티크의원 인천점 원장</li>
              </ul>
              <p className="society">
                <strong>소속 학회:</strong> 대한미용성형레이저의학회 · 대한레이저피부모발학회 · 대한비만미용학회 · 대한필러학회 정회원
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========== S6. Space Gallery ========== */}
      <section className="section space">
        <div className="container">
          <div className="section-header reveal">
            <p className="eyebrow">MORINE SPACE</p>
            <h2 className="serif-mix">제모만을 위해 <em>준비된 공간</em></h2>
          </div>
          <div className="gallery reveal">
            <div className="g-item">
              <img src="/morine/6BAtESae-.jpg" alt="모린 로비" />
              <div className="g-cap"><span>01</span><p>모린 로비</p></div>
            </div>
            <div className="g-item">
              <img src="/morine/222222.jpg" alt="1인 리클라이너 대기실" />
              <div className="g-cap"><span>02</span><p>1인 리클라이너 대기실</p></div>
            </div>
            <div className="g-item">
              <img src="/morine/3333333333.jpg" alt="바디제모 전용 샤워실" />
              <div className="g-cap"><span>03</span><p>바디제모 전용 샤워실</p></div>
            </div>
            <div className="g-item">
              <img src="/morine/444444444444.jpg" alt="원내 카페" />
              <div className="g-cap"><span>04</span><p>원내 카페</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== S7. Lead Form ========== */}
      <section className="section lead-form" id="consult">
        <div className="container">
          <div className="form-grid">
            <div className="form-info reveal">
              <p className="eyebrow gold">FREE CONSULTATION</p>
              <h2 className="serif-mix light">
                30초만에 <em className="gold">상담 신청</em><br/>
                담당자가 <em className="gold">바로</em> 답변드립니다
              </h2>
              <ul className="form-perks">
                <li><span>✓</span> 100% 예약제 — 부담스런 추가 결제 권유 없음</li>
                <li><span>✓</span> 평일 21:00까지 야간진료</li>
                <li><span>✓</span> 서면역 13번 출구 도보 2분</li>
              </ul>
              <p className="form-note">신청 즉시 톡톡으로 연결됩니다 (영업시간 외 접수 시 다음 영업일 답변)</p>
            </div>

            <form className="form-card reveal" onSubmit={submitForm}>
              {!formSubmitted ? (
                <>
                  <h3>상담 신청하기</h3>
                  <label>
                    <span>이름</span>
                    <input 
                      type="text" 
                      required 
                      placeholder="홍길동" 
                      value={form.name}
                      onChange={(e) => setForm({...form, name: e.target.value})}
                    />
                  </label>
                  <label>
                    <span>연락처</span>
                    <input 
                      type="tel" 
                      required 
                      placeholder="010-0000-0000"
                      value={form.phone}
                      onChange={(e) => setForm({...form, phone: e.target.value})}
                    />
                  </label>
                  <label>
                    <span>관심 부위</span>
                    <select value={form.area} onChange={(e) => setForm({...form, area: e.target.value})}>
                      <option>얼굴 (남성 수염/여성 솜털)</option>
                      <option>상체 (가슴·복부·팔 등)</option>
                      <option>하체 (다리·종아리)</option>
                      <option>겨드랑이</option>
                      <option>브라질리언</option>
                      <option>기타 / 상담 후 결정</option>
                    </select>
                  </label>
                  <label>
                    <span>희망 일정</span>
                    <select value={form.preferred} onChange={(e) => setForm({...form, preferred: e.target.value})}>
                      <option>평일 오후 (13~17시)</option>
                      <option>평일 저녁 (17~21시)</option>
                      <option>토요일</option>
                      <option>상관 없음</option>
                    </select>
                  </label>
                  <p className="form-policy">개인정보는 상담 응대 목적으로만 사용되며, 응대 완료 후 즉시 폐기됩니다.</p>
                  <button type="submit" className="btn btn-primary btn-block btn-large">상담 신청 + 톡톡 연결</button>
                </>
              ) : (
                <div className="form-success">
                  <div className="success-icon">✓</div>
                  <h3>신청 완료</h3>
                  <p>{form.name}님, 곧 톡톡으로 연결됩니다.<br/>창이 열리지 않으면 아래 버튼을 눌러주세요.</p>
                  <a href={NAVER_TALK} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-block btn-large">톡톡 열기</a>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* ========== S8. FAQ ========== */}
      <section className="section faq">
        <div className="container">
          <div className="section-header reveal">
            <p className="eyebrow">FAQ</p>
            <h2 className="serif-mix">자주 묻는 <em>질문</em></h2>
          </div>
          <div className="faq-list reveal">
            {[
              {q:'제모는 보통 몇 회 정도 받아야 하나요?', a:'남성 제모는 일반적으로 10회 전후의 시술이 필요합니다. 여성 바디 제모의 경우 5회로 상당 부분 제모가 되지만, 깔끔한 제모 및 유지 관리를 희망하시는 경우 10회가 필요할 수 있습니다. 겨드랑이, 브라질리언의 경우 남/여 모두 10회 전후의 시술이 필요합니다.'},
              {q:'시술 시 통증은 어떤가요?', a:'모린은 4중 통증 완화 프로그램(마취 크림, 쿨링 가스, 쿨링 에어, 아이싱 스틱)을 운영합니다. 통증에 민감하신 분도 편안하게 시술받으실 수 있습니다.'},
              {q:'시술 당일 어떻게 준비해야 하나요?', a:'전날 저녁 또는 당일 아침에 면도 후 내원해주세요. 시술 당일 로션, 선크림은 바르지 않는 것이 좋으며, 태닝·왁싱은 시술 전 피해주셔야 합니다.'},
              {q:'표시된 가격 외에 추가 비용이 있나요?', a:'없습니다. 모린의 모든 시술가에는 마취크림, 진정크림 도포, 쿨링이 모두 포함되어 있어 추가 비용이 발생하지 않습니다.'},
              {q:'예약 없이 방문해도 되나요?', a:'모린의원은 100% 예약제로 운영됩니다. 대기 시간 없이 시술받으실 수 있도록 네이버예약으로 사전 예약 부탁드립니다.'},
            ].map((f, i) => (
              <div className={`faq-item ${openFaq === i ? 'open' : ''}`} key={i}>
                <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  <span className="faq-mark serif italic">Q.</span>
                  <span className="faq-text">{f.q}</span>
                  <span className="faq-toggle">{openFaq === i ? '−' : '+'}</span>
                </button>
                <div className="faq-a-wrap">
                  <div className="faq-a"><span className="faq-mark serif italic">A.</span><p>{f.a}</p></div>
                </div>
              </div>
            ))}
          </div>
          <div className="faq-cta reveal">
            <p>더 궁금한 점이 있으신가요?</p>
            <a 
              href={NAVER_TALK} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-primary"
              onClick={() => track('chat_click', { from: 'faq' })}
            >톡톡으로 1:1 문의</a>
          </div>
        </div>
      </section>

      {/* ========== S9. Location ========== */}
      <section className="section location" id="location">
        <div className="container">
          <div className="section-header reveal">
            <p className="eyebrow">CLINIC GUIDE</p>
            <h2 className="serif-mix">오시는 <em>길</em></h2>
          </div>
          <div className="loc-grid">
            <div className="loc-info reveal">
              <div className="loc-row">
                <p className="loc-label">ADDRESS</p>
                <p className="loc-text">부산광역시 부산진구 새싹로14번길 14<br/>M메디컬빌딩 6층</p>
                <span className="loc-tag">서면역 13번 출구 도보 2분</span>
                <p className="loc-sub">모린이 위치한 M메디컬빌딩 1층 자주식, 기계식 주차 가능</p>
              </div>
              <div className="loc-row">
                <p className="loc-label">HOURS</p>
                <div className="loc-hours">
                  <div><span>월·화·수·금</span><strong>PM 1:00 ~ PM 9:00</strong><small>(접수마감 20:30)</small></div>
                  <div><span>토·일</span><strong>AM 11:00 ~ PM 6:00</strong><small>(접수마감 17:30)</small></div>
                </div>
                <p className="loc-sub">* 주말 정상진료 / 평일 야간진료 / 목요일 휴진</p>
              </div>
              <div className="loc-row">
                <p className="loc-label">CONTACT</p>
                <a href={`tel:${TEL.replace(/-/g,'')}`} className="loc-phone">{TEL}</a>
              </div>
              <div className="loc-maps">
                <a href="https://map.kakao.com/?q=모린의원" target="_blank" rel="noopener noreferrer" className="map-pill kakao">카카오맵</a>
                <a href="https://map.naver.com/p/search/모린의원" target="_blank" rel="noopener noreferrer" className="map-pill naver">네이버지도</a>
                <a href="https://maps.google.com/?q=모린의원+부산+서면" target="_blank" rel="noopener noreferrer" className="map-pill google">구글맵</a>
              </div>
            </div>
            <div className="loc-map">
              <NaverMap
                address={CLINIC.address}
                title={CLINIC.name}
                searchQuery={CLINIC.searchQuery}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========== Final CTA ========== */}
      <section className="section final-cta">
        <div className="final-bg">
          <img src="/morine/6CbXI7ysU.jpg" alt="" />
          <div className="final-overlay"></div>
        </div>
        <div className="container">
          <div className="final-content reveal">
            <p className="eyebrow gold">BEGIN YOUR MORINE EXPERIENCE</p>
            <h2 className="serif-mix light">
              지금 시작하면, <em className="gold">프로모션</em>가로<br/>
              제모를 경험하실 수 있습니다
            </h2>
            <p className="final-cd">이벤트 마감까지 <strong>D-{cd.days}</strong></p>
            <div className="final-actions">
              <a 
                href={NAVER_BOOKING} 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn btn-gold btn-large"
                onClick={() => track('reservation_click', { from: 'final' })}
              >네이버 예약하기 →</a>
              <a 
                href={NAVER_TALK} 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn btn-line-light btn-large"
                onClick={() => track('chat_click', { from: 'final' })}
              >톡톡 상담하기</a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <p className="f-name">MORINE CLINIC</p>
            <p className="f-tag">毛 + Marine · 정교한 제모의 새로운 기준</p>
          </div>
          <div className="footer-info">
            <p>부산광역시 부산진구 새싹로14번길 14 M메디컬빌딩 6층</p>
            <p>대표자: 이후상 | 사업자등록번호: 503-78-00551</p>
            <p>전화: 051-802-1436 | 팩스: 051-802-1437</p>
          </div>
          <div className="footer-links">
            <a href="#">병원소개</a>
            <a href="#">개인정보처리방침</a>
            <a href="#">이용약관</a>
            <a href="#">비급여진료비</a>
          </div>
          <p className="compliance">
            ※ 본 페이지는 의료법 제56조에 의거 의료광고 사전심의 대상 콘텐츠 미게시 정책을 준수합니다.
          </p>
          <p className="copyright">© 2026 MORINE CLINIC. All Rights Reserved.</p>
        </div>
      </footer>

      {/* Sticky Bottom CTA */}
      <div className="sticky-cta">
        <a 
          href={NAVER_TALK} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="s-btn chat"
          onClick={() => track('chat_click', { from: 'sticky' })}
        >
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c5.5 0 10 3.58 10 8s-4.5 8-10 8c-1.24 0-2.43-.18-3.53-.5C5.55 21 2 21 2 21c2.33-2.33 2.7-3.9 2.75-4.5C3.05 15.07 2 13.13 2 11c0-4.42 4.5-8 10-8z"/></svg>
          <span>톡톡 상담</span>
        </a>
        <a 
          href={NAVER_BOOKING} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="s-btn book"
          onClick={() => track('reservation_click', { from: 'sticky' })}
        >
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/></svg>
          <span>네이버 예약</span>
        </a>
        <a 
          href={NAVER_REVIEW} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="s-btn review"
          onClick={() => track('review_click', { from: 'sticky' })}
        >
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
          <span>네이버 후기 살펴보기</span>
        </a>
      </div>

      {/* Exit Intent Modal (이탈 방지 팝업) */}
      {showExitPopup && (
        <div className="exit-modal-container">
          <div className="exit-overlay" onClick={() => setShowExitPopup(false)}></div>
          <div className="exit-popup">
            <button className="exit-close-btn" onClick={() => setShowExitPopup(false)} aria-label="닫기">×</button>
            <div className="exit-badge">🎁 이탈 방지 특별 혜택</div>
            <h2>잠깐만요, 벌써 가시나요? 😢</h2>
            <p className="exit-sub">
              지금 상담 신청하시면 <strong>대기 없는 빠른 예약</strong>과 함께<br/>
              <strong>모린의원만의 이 달의 특별 프로모션</strong>을 안내해 드립니다!
            </p>

            <form className="exit-form" onSubmit={submitExitForm}>
              {!exitSubmitted ? (
                <>
                  <div className="exit-form-row">
                    <label htmlFor="exit-name">이름</label>
                    <input 
                      id="exit-name"
                      type="text" 
                      required 
                      placeholder="이름을 입력해주세요" 
                      value={exitForm.name}
                      onChange={(e) => setExitForm({...exitForm, name: e.target.value})}
                    />
                  </div>
                  <div className="exit-form-row">
                    <label htmlFor="exit-phone">연락처</label>
                    <input 
                      id="exit-phone"
                      type="tel" 
                      required 
                      placeholder="연락처 (예: 010-0000-0000)" 
                      value={exitForm.phone}
                      onChange={(e) => setExitForm({...exitForm, phone: e.target.value})}
                    />
                  </div>
                  <div className="exit-form-row">
                    <label htmlFor="exit-area">관심 부위</label>
                    <select 
                      id="exit-area"
                      value={exitForm.area} 
                      onChange={(e) => setExitForm({...exitForm, area: e.target.value})}
                    >
                      <option>얼굴 (남성 수염/여성 솜털)</option>
                      <option>상체 (가슴·복부·팔 등)</option>
                      <option>하체 (다리·종아리)</option>
                      <option>겨드랑이</option>
                      <option>브라질리언</option>
                      <option>기타 / 상담 후 결정</option>
                    </select>
                  </div>
                  <p className="exit-policy">
                    * 수집된 개인정보는 상담 완료 및 예약 지원 용도로만 사용되며 즉시 안전하게 폐기됩니다.
                  </p>
                  <button type="submit" className="btn btn-primary btn-block btn-large exit-submit-btn">
                    혜택 적용하고 빠른 상담 신청하기
                  </button>
                  <button type="button" className="exit-cancel-link" onClick={() => setShowExitPopup(false)}>
                    아니오, 혜택을 포기하고 그냥 나가겠습니다.
                  </button>
                </>
              ) : (
                <div className="exit-success">
                  <div className="exit-success-icon">✓</div>
                  <h3>특별 혜택 적용 완료!</h3>
                  <p>곧 네이버 톡톡 상담창으로 이동하여 친절한 안내를 도와드리겠습니다.</p>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default App
