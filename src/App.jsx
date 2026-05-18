import { useEffect, useState } from 'react'
import './App.css'

// ============ Config ============
const NAVER_BOOKING = 'https://booking.naver.com/'
const NAVER_TALK = 'https://talk.naver.com/ct/wc4umn'
const TEL = '051-802-1436'

// 이벤트 마감일 (블루프린트 기준)
const EVENT_END = new Date('2026-05-31T23:59:59+09:00')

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

// ============ App ============
function App() {
  useScrollReveal()
  const cd = useCountdown(EVENT_END.getTime())
  const [scrolled, setScrolled] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [form, setForm] = useState({ name: '', phone: '', area: '얼굴', preferred: '평일 오후' })
  const [formSubmitted, setFormSubmitted] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const submitForm = (e) => {
    e.preventDefault()
    track('form_submit', { area: form.area })
    // 데모: 실제로는 백엔드 API 또는 톡톡 메시지 자동 전송
    const msg = encodeURIComponent(`[모린의원 상담 신청]\n이름: ${form.name}\n연락처: ${form.phone}\n관심 부위: ${form.area}\n희망 일정: ${form.preferred}`)
    setFormSubmitted(true)
    setTimeout(() => {
      window.open(`${NAVER_TALK}?ref=landing&msg=${msg}`, '_blank')
    }, 800)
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
            정교한 시술과 책임제 운영이<br/>
            당신만의 깨끗한 일상을 만듭니다.
          </p>

        </div>

        <div className="hero-trust-bar">
          <div className="trust-item"><b>3<small>대</small></b><span>젠틀맥스 프로 플러스</span></div>
          <div className="trust-item"><b>10<small>회+</small></b><span>2개월 추가 책임제</span></div>
          <div className="trust-item"><b>21<small>:00</small></b><span>평일 야간진료</span></div>
          <div className="trust-item"><b>2<small>분</small></b><span>서면역 13번출구 도보</span></div>
        </div>
      </section>

      {/* Connector */}
      <div className="connector"><span className="dot"></span><span className="line"></span></div>

      {/* ========== S1. 책임제 (광고 매칭 핵심) ========== */}
      <section className="section commitment" id="commitment">
        <div className="commit-bg">
          <img src="/morine/6CbXI7Krr.jpg" alt="" />
          <div className="commit-overlay"></div>
        </div>
        <div className="watermark watermark-light">책임</div>

        <div className="container">
          <div className="commit-content reveal">
            <p className="kicker gold">COMMITMENT PROGRAM</p>
            <h2 className="huge-kor light">
              10회 이후에도<br/>
              <em className="gold">남은 털까지 확인합니다</em>
            </h2>
            <p className="lead-sub light">제모가 애매하게 끝나지 않도록, 모린은 책임제 기준을 먼저 제안합니다.</p>
            
            <p className="commit-desc">
              "이만하면 됐다"가 아니라,<br/>
              <strong>"남김없이 끝났다"까지</strong> 책임집니다.
            </p>

            {/* Comparison chart */}
            <div className="commit-compare">
              <div className="cc-item">
                <div className="cc-bar cc-other">
                  <span className="cc-label">15회 이상</span>
                  <div className="cc-fill" style={{height: '100%'}}></div>
                </div>
                <p className="cc-name">타원</p>
              </div>
              <div className="cc-vs">VS</div>
              <div className="cc-item highlight">
                <div className="cc-bar cc-ours">
                  <span className="cc-label">10회 + 무제한</span>
                  <div className="cc-fill" style={{height: '67%'}}></div>
                </div>
                <p className="cc-name">모린의원</p>
              </div>
            </div>
            <p className="cc-note">10회 시술 이후 <strong>2개월간 잔털 정리</strong> · 추가 결제 없음</p>

            <div className="commit-cards">
              <div className="commit-card">
                <div className="commit-num">∞</div>
                <div className="commit-body">
                  <h3>2개월 추가 책임제</h3>
                  <p>10회 이후 추가 결제 없이 2개월간 추가 시술</p>
                </div>
              </div>
              <div className="commit-card">
                <div className="commit-num">✓</div>
                <div className="commit-body">
                  <h3>잔털까지 책임</h3>
                  <p>완전한 제모 단계까지 모린이 끝맺음 합니다</p>
                </div>
              </div>
            </div>

            <a 
              href={NAVER_BOOKING} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-gold btn-large"
              onClick={() => track('reservation_click', { from: 'commitment' })}
            >지금 책임제 시작하기 →</a>
          </div>
        </div>
      </section>
      <div className="connector"><span className="dot"></span><span className="line"></span></div>

      {/* ========== S1-1. Treatment Rhythm Plan ========== */}
      <section className="section rhythm-plan">
        <div className="rhythm-bg-word">RHYTHM</div>
        <div className="container">
          <div className="rhythm-head reveal">
            <p className="kicker gold">TREATMENT RHYTHM</p>
            <h2>
              제모는 한 번의 시술보다<br/>
              <strong>털이 자라는 리듬을 맞추는 과정</strong>입니다
            </h2>
            <p>
              부위와 모질에 따라 필요한 간격과 회차가 달라집니다.<br/>
              모린은 상담 단계에서 “내 털에는 어떤 플랜이 맞는지” 먼저 설명합니다.
            </p>
          </div>

          <div className="rhythm-list reveal">
            <article className="rhythm-row">
              <div className="rhythm-media has-image">
                <img src="/morine/6BAxgNcPA.jpg" alt="레이저 핸드피스와 팁 클로즈업" />
                <span>실제 장비/팁 이미지</span>
              </div>
              <div className="rhythm-copy">
                <p className="type">TYPE 01.</p>
                <h3>얇은 털·잔털은 더 촘촘한 레이저 조사</h3>
                <ul>
                  <li>권장 이미지: 팔·얼굴 잔털 클로즈업</li>
                  <li>핵심 메시지: 출력보다 반응 기록이 중요</li>
                  <li>랜딩 목적: “나에게 맞게 봐주는 곳” 인식</li>
                </ul>
              </div>
            </article>

            <article className="rhythm-row reverse">
              <div className="rhythm-media placeholder">
                <b>IMAGE SLOT</b>
                <span>남성 수염 또는 바디 제모 전용 컷</span>
                <small>촬영 권장: 턱선/종아리/팔 하완 클로즈업</small>
              </div>
              <div className="rhythm-copy">
                <p className="type">TYPE 02.</p>
                <h3>굵고 빠르게 자라는 털은 강도와 주기 조절</h3>
                <ul>
                  <li>권장 이미지: 남성 수염·바디 모질 비교</li>
                  <li>핵심 메시지: 같은 제모라도 부위마다 설계가 다름</li>
                  <li>랜딩 목적: 가격보다 전문성으로 설득</li>
                </ul>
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
            <p className="price-disclaimer-top">* 마취크림 · 진정크림 · 쿨링 모두 포함 (추가비용 0원)</p>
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
                  <tr><td>얼굴 전체</td><td className="hide-sm">얼굴 전 영역</td><td><s>157,000원</s></td><td><strong>79,000원</strong></td></tr>
                  <tr><td>브라질리언</td><td className="hide-sm">성기 + 항문 + 회음부</td><td><s>160,000원</s></td><td><strong>89,000원</strong></td></tr>
                  <tr><td>항문 + 회음부 쉐이빙</td><td className="hide-sm">민감 부위 시술 전 쉐이빙 서비스</td><td>—</td><td><strong>10,000원</strong></td></tr>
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
                  <tr><td>겨드랑이</td><td className="hide-sm">양 겨드랑이 전체</td><td><s>25,000원</s></td><td><strong>13,000원</strong></td></tr>
                  <tr className="row-hot"><td><strong>팔 전체 (손 포함)</strong> <span className="hot">HOT</span></td><td className="hide-sm">팔 상완 + 하완 + 손등 + 손가락</td><td><s>120,000원</s></td><td><strong>61,000원</strong></td></tr>
                  <tr className="row-hot"><td><strong>다리 전체 (발 포함)</strong> <span className="hot">HOT</span></td><td className="hide-sm">허벅지 + 종아리 + 발등 + 발가락</td><td><s>145,000원</s></td><td><strong>79,000원</strong></td></tr>
                  <tr><td>종아리 + 무릎</td><td className="hide-sm">무릎 포함 종아리 전체</td><td><s>70,000원</s></td><td><strong>39,000원</strong></td></tr>
                  <tr className="row-hot"><td><strong>브라질리언</strong> <span className="hot">HOT</span></td><td className="hide-sm">성기 + 항문 + 회음부</td><td><s>130,000원</s></td><td><strong>69,000원</strong></td></tr>
                  <tr><td>항문 + 회음부 쉐이빙</td><td className="hide-sm">민감 부위 시술 전 쉐이빙 서비스</td><td>—</td><td><strong>10,000원</strong></td></tr>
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

      {/* ========== S3. Why Morine ========== */}
      <section className="section why" id="why">
        <div className="watermark">전문</div>
        <div className="container">
          <div className="section-header reveal">
            <p className="kicker">WHY MORINE?</p>
            <p className="eng-italic">Hair Removal Only.</p>
            <h2 className="huge-kor">제모에 필요한 기준만<br/><em>촘촘하게 남겼습니다</em></h2>
            <p className="lead-sub">피부 상태, 모의 굵기, 대기 동선, 시술 후 기록까지.<br/>모린은 제모를 받는 과정 전체를 기준으로 설계합니다.</p>
          </div>

          <div className="why-grid">
            {[
              {n:'01', t:'맞춤의 디테일', d:'피부 톤, 모의 굵기, 반응 하나까지 섬세하게 살피는 1:1 시술', img:'/morine/6BAhwH6WH.jpg'},
              {n:'02', t:'머무는 순간의 편안함', d:'시선 걱정 없이 온전히 개인에게 집중되는 1인 공간', img:'/morine/6BAtFkrPK.jpg'},
              {n:'03', t:'소중한 당신의 시간', d:'꼼꼼한 제모로 내원 횟수를 줄이고, 일상으로 더 빠르게', img:'/morine/6BAlL2EZo.jpg'},
            ].map((c, i) => (
              <div className="why-card reveal" key={i} style={{transitionDelay: `${i*0.1}s`}}>
                <div className="why-img"><img src={c.img} alt={c.t} /></div>
                <div className="why-body">
                  <span className="why-label">KEY POINT {c.n}</span>
                  <h3>{c.t}</h3>
                  <p>{c.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="connector"><span className="dot"></span><span className="line"></span></div>

      {/* ========== S4. Defined by Detail (5 values) ========== */}
      <section className="section detail">
        <div className="watermark watermark-light">디테일</div>
        <div className="container">
          <div className="section-header reveal">
            <p className="kicker gold">DEFINED BY DETAIL</p>
            <p className="eng-italic light">The way Morine cares.</p>
            <h2 className="huge-kor light">기록하고, 살피고,<br/><em className="gold">다음 회차에 반영합니다</em></h2>
            <p className="lead-sub light">같은 부위라도 피부와 털의 반응은 다르기 때문에<br/>모린은 매 회차의 디테일을 남깁니다.</p>
          </div>
          <div className="detail-grid">
            {[
              {t:'Customized', l:'맞춤형', d:'시술 후 개인별 시술 레포트 제공. 레이저 세기를 기록하고 반응을 확인해 맞춤형으로 시술합니다.'},
              {t:'Privacy', l:'프라이버시', d:'리클라이너 대기실부터 시술실까지 항상 1인 공간. 세심한 쉐이빙 서비스도 준비됩니다.'},
              {t:'Rest', l:'휴식', d:'바디제모를 위한 전용 샤워실, 긴장을 녹여 줄 원내 카페 음료까지 준비됩니다.'},
              {t:'Clean', l:'깨끗함', d:'UV살균된 1인 1팁 사용으로 위생적인 시술. 환풍·공기청정기로 탄 냄새와 연기를 최소화합니다.'},
              {t:'Prompt', l:'신속함', d:'100% 예약제로 필요하신 시술만 빠르게. 부담스런 상담이나 추가 결제 권유는 모린에 없습니다.'},
            ].map((d, i) => (
              <div className="detail-card reveal" key={i} style={{transitionDelay: `${i*0.06}s`}}>
                <span className="detail-num serif italic">{String(i+1).padStart(2,'0')}</span>
                <h3 className="serif">{d.t}</h3>
                <p className="detail-label">[ {d.l} ]</p>
                <p className="detail-desc">{d.d}</p>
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
              <h3 className="serif-mix">프리미엄 제모 레이저, <em>3대 도입</em></h3>
              <p className="eq-desc">비용을 아끼기 위해 타협하지 않습니다. 3대를 구비해 대기 없는 맞춤형 시술을 제공합니다.</p>
              <div className="eq-stats">
                <div><b>38<small>%↑</small></b><span>출력 향상</span></div>
                <div><b>2<small>ms</small></b><span>펄스 폭</span></div>
                <div><b>1:1</b><span>1인 1팁</span></div>
                <div><b>4중</b><span>통증 완화</span></div>
              </div>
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
            <p className="section-sub">남녀분리 파우더룸 · 1인 리클라이너 대기실 · 전용 샤워실 · 원내 카페</p>
          </div>
          <div className="gallery reveal">
            <div className="g-large">
              <img src="/morine/6BAtESae-.jpg" alt="모린 라운지" />
              <div className="g-cap"><span>01</span><p>모린 라운지</p></div>
            </div>
            <div className="g-side">
              <div className="g-small">
                <img src="/morine/6BAlKLKQ3.jpg" alt="대기 공간" />
                <div className="g-cap"><span>02</span><p>대기 공간</p></div>
              </div>
              <div className="g-small">
                <img src="/morine/6BAtFkrPK.jpg" alt="라운지 영역" />
                <div className="g-cap"><span>03</span><p>라운지 영역</p></div>
              </div>
              <div className="g-small">
                <img src="/morine/6BAfIk_ns.jpg" alt="모린 사인" />
                <div className="g-cap"><span>04</span><p>리셉션</p></div>
              </div>
              <div className="g-small">
                <img src="/morine/6BAlL2EZo.jpg" alt="모린 인테리어" />
                <div className="g-cap"><span>05</span><p>프라이빗 공간</p></div>
              </div>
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
                <li><span>✓</span> 마취크림·쿨링·진정크림 모두 포함</li>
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
                      <option>웨딩라인 패키지</option>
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
              {q:'제모는 보통 몇 회 정도 받아야 하나요?', a:'개인 모량과 부위에 따라 다르지만 일반적으로 8~12회 시술을 권장합니다. 모린의원은 10회 시술 이후 2개월간 무제한 잔털 정리가 포함된 책임제를 운영하고 있어, "남김없이 끝났다"까지 책임집니다.'},
              {q:'시술 시 통증은 어떤가요?', a:'모린은 4중 통증 완화 프로그램(마취 크림, 쿨링 가스, 쿨링 에어, 아이싱 스틱)을 운영합니다. 통증에 민감하신 분도 편안하게 시술받으실 수 있습니다.'},
              {q:'시술 당일 어떻게 준비해야 하나요?', a:'전날 저녁 또는 당일 아침에 면도 후 내원해주세요. 시술 당일 로션, 선크림은 바르지 않는 것이 좋으며, 태닝·왁싱은 시술 전 피해주셔야 합니다.'},
              {q:'표시된 가격 외에 추가 비용이 있나요?', a:'없습니다. 모린의 모든 시술가에는 마취크림, 진정크림 도포, 쿨링이 모두 포함되어 있어 추가 비용이 발생하지 않습니다.'},
              {q:'예약 없이 방문해도 되나요?', a:'모린의원은 100% 예약제로 운영됩니다. 대기 시간 없이 시술받으실 수 있도록 네이버예약 또는 톡톡으로 사전 예약 부탁드립니다.'},
              {q:'주차는 어떻게 하나요?', a:'M메디컬빌딩 내 기계식 주차가 가능합니다. 서면역 13번 출구에서 도보 2분 거리로 대중교통도 매우 편리합니다.'},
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
          <div className="loc-grid reveal">
            <div className="loc-info">
              <div className="loc-row">
                <p className="loc-label">ADDRESS</p>
                <p className="loc-text">부산광역시 부산진구 새싹로14번길 14<br/>M메디컬빌딩 6층</p>
                <span className="loc-tag">서면역 13번 출구 도보 2분</span>
                <p className="loc-sub">M메디컬빌딩 내 기계식 주차 가능</p>
              </div>
              <div className="loc-row">
                <p className="loc-label">HOURS</p>
                <div className="loc-hours">
                  <div><span>평일</span><strong>PM 1:00 ~ PM 9:00</strong><small>(접수마감 20:30)</small></div>
                  <div><span>토요일</span><strong>AM 11:00 ~ PM 6:00</strong><small>(접수마감 17:30)</small></div>
                </div>
                <p className="loc-sub">* 일요일 휴진 / 공휴일 단축 / 점심시간 없이 정상진료</p>
              </div>
              <div className="loc-row">
                <p className="loc-label">CONTACT</p>
                <a href={`tel:${TEL.replace(/-/g,'')}`} className="loc-phone">{TEL}</a>
                <p className="loc-sub">FAX 051-802-1437</p>
              </div>
              <div className="loc-maps">
                <a href="https://map.kakao.com/?q=모린의원" target="_blank" rel="noopener noreferrer" className="map-pill kakao">카카오맵</a>
                <a href="https://map.naver.com/p/search/모린의원" target="_blank" rel="noopener noreferrer" className="map-pill naver">네이버지도</a>
                <a href="https://maps.google.com/?q=모린의원+부산+서면" target="_blank" rel="noopener noreferrer" className="map-pill google">구글맵</a>
              </div>
            </div>
            <div className="loc-map">
              <iframe
                src="https://maps.google.com/maps?q=%EB%B6%80%EC%82%B0%EA%B4%91%EC%97%AD%EC%8B%9C+%EB%B6%80%EC%82%B0%EC%A7%84%EA%B5%AC+%EC%83%88%EC%8B%B9%EB%A1%9C14%EB%B2%88%EA%B8%B8+14&output=embed"
                title="모린의원 위치"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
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
              제모 책임제를 경험하실 수 있습니다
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
            ※ 의료광고 사전심의필 제 ____호 (유효기간 ____년 ____월까지)<br/>
            ※ 본 페이지는 의료법 제56조에 의거 의료광고 사전심의 대상 콘텐츠 미게시 정책을 준수합니다.
          </p>
          <p className="copyright">© 2026 MORINE CLINIC. All Rights Reserved.</p>
        </div>
      </footer>

      {/* Sticky Bottom CTA */}
      <div className="sticky-cta">
        <a 
          href={`tel:${TEL.replace(/-/g,'')}`} 
          className="s-btn phone"
          onClick={() => track('phone_click', { from: 'sticky' })}
        >
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.37 1.9.72 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0122 16.92z"/></svg>
          <span>전화</span>
        </a>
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
      </div>
    </>
  )
}

export default App
