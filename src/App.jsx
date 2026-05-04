import './App.css'

function App() {
  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <p className="hero-sub">Morine Clinic</p>
          <h1>정교한 제모의<br/>새로운 기준</h1>
          <p className="hero-clinic">모린의원</p>
          <p className="hero-location">부산 서면</p>
        </div>
        <div className="hero-scroll">
          <span>SCROLL</span>
          <div className="scroll-line"></div>
        </div>
      </section>

      {/* Equipment Section */}
      <section className="section equipment">
        <div className="section-header">
          <p className="section-tag">LASER EQUIPMENT</p>
          <h2>레이저제모 중점 시술</h2>
          <h3 className="highlight">젠틀맥스 프로 플러스 3대 도입</h3>
        </div>
        <div className="equipment-features">
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 6v6l4 2"/>
              </svg>
            </div>
            <p>얼굴부터 바디까지<br/>비교 불가한 시술 결과</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <p>보다 더 쾌적한 예약을 위해<br/>추가 1대 도입 중</p>
          </div>
        </div>
      </section>

      {/* Responsibility Section */}
      <section className="section responsibility">
        <div className="responsibility-content">
          <p className="section-tag">MORINE PROMISE</p>
          <h2>전국 최초<br/><span className="highlight">제모 책임제 시행</span></h2>
          <p className="sub-text">지지부진한 제모, 모린이 책임지고 끝내드릴게요</p>
          <ul className="promise-list">
            <li>
              <span className="check">✓</span>
              10회 이후 <strong>2개월간 무제한 제모</strong>
            </li>
            <li>
              <span className="check">✓</span>
              추가 결제 없이, 남은 <strong>잔털 정리 가능</strong>
            </li>
          </ul>
        </div>
      </section>

      {/* Treatment Areas Section */}
      <section className="section treatment">
        <div className="section-header">
          <p className="section-tag">TIPS BY TREATMENT AREA</p>
          <p className="section-sub">빠르지만 <strong>충분히 강하게</strong></p>
          <p className="section-sub">그러나, <strong>피부가 허용하는 만큼</strong>만</p>
          <h2>시술 부위별 노하우</h2>
        </div>
        
        <div className="treatment-grid">
          <div className="treatment-card">
            <span className="card-number">01</span>
            <h3>남성 얼굴</h3>
            <h4>억센 수염의 정교한 처리</h4>
            <ul>
              <li>12J/cm² 이상의 높은 출력과 10ms 이상의 파장폭을 조절하여 <strong>깊은 모근까지 확실하게 타격</strong></li>
              <li>시술 전, 인상의 완성도를 결정짓는 눈썹과 구레나룻 라인을 <strong>세밀하게 상의하여 다듬어</strong> 드립니다</li>
            </ul>
          </div>
          
          <div className="treatment-card">
            <span className="card-number">02</span>
            <h3>여성 얼굴</h3>
            <h4>칙칙함을 지우는 미세 잔털</h4>
            <ul>
              <li><strong>털을 태우는 파장과 모낭을 파괴하는 파장</strong>을 동시에 고려</li>
              <li>넓은 파장폭과 좁은 파장폭의 균형을 맞춘 <strong>모린만의 독점 노하우</strong>로 솜털 하나까지 놓치지 않습니다</li>
            </ul>
          </div>
          
          <div className="treatment-card">
            <span className="card-number">03</span>
            <h3>남성 바디</h3>
            <h4>부위별 밀도와 굵기의 조율</h4>
            <ul>
              <li>강한 출력을 견디는 남성 피부의 특성을 살리되 부위별로 <strong>다른 털의 굵기에 맞춰 에너지를 섬세하게 조정</strong>하여 시술</li>
            </ul>
          </div>
          
          <div className="treatment-card">
            <span className="card-number">04</span>
            <h3>여성 바디</h3>
            <h4>여린 피부를 위한 안전한 접근</h4>
            <ul>
              <li>높은 출력이 항상 정답은 아닙니다. 레이저 후의 반응을 예민하게 예측하여 <strong>자극은 줄이고 제모 효과는 극대화</strong>하는 안전한 균형점을 찾아 시술</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Details Section */}
      <section className="section details">
        <div className="section-header">
          <p className="section-tag">DEFINED BY DETAIL</p>
          <h2>디테일이 만드는 제모 경험</h2>
        </div>
        
        <div className="details-grid">
          <div className="detail-card">
            <div className="detail-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <h3>Customized</h3>
            <p className="detail-label">맞춤형</p>
            <p>시술 후에는 개인별 시술 레포트를 챙겨드려요. 레이저 세기를 기록하고 반응을 확인하여, 맞춤형으로 시술합니다.</p>
          </div>
          
          <div className="detail-card">
            <div className="detail-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
            </div>
            <h3>Privacy</h3>
            <p className="detail-label">프라이버시</p>
            <p>리클라이너 대기실부터 시술실까지 항상 1인 공간. 세심한 쉐이빙 서비스도 준비되어 있습니다.</p>
          </div>
          
          <div className="detail-card">
            <div className="detail-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/>
              </svg>
            </div>
            <h3>Rest</h3>
            <p className="detail-label">휴식</p>
            <p>바디제모를 위한 전용 샤워실과 긴장을 녹여 줄 원내카페 음료까지. 오직 당신의 편안함만을 생각합니다.</p>
          </div>
          
          <div className="detail-card">
            <div className="detail-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
              </svg>
            </div>
            <h3>Clean</h3>
            <p className="detail-label">깨끗함</p>
            <p>UV살균된 1인 1팁 사용으로 위생적인 시술. 전 시술실 환풍시설, 공기청정기 배치로 탄 냄새와 해로운 연기를 최소화합니다.</p>
          </div>
          
          <div className="detail-card">
            <div className="detail-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <h3>Prompt Service</h3>
            <p className="detail-label">신속함</p>
            <p>100% 예약제로, 필요하신 시술만 빠르게 준비하겠습니다. 부담스런 상담이나 추가 결제 권유는 모린에 없습니다.</p>
          </div>
        </div>
      </section>

      {/* Space Section */}
      <section className="section space">
        <div className="space-overlay"></div>
        <div className="space-content">
          <p className="section-tag light">MORINE SPACE</p>
          <h2>제모만을 위해<br/>준비된 공간</h2>
          <p className="space-desc">프라이빗한 대기 공간부터 전용 샤워실까지<br/>오직 당신의 편안한 제모 경험을 위해 설계되었습니다</p>
        </div>
      </section>

      {/* Location Section */}
      <section className="section location">
        <div className="section-header">
          <p className="section-tag">CLINIC GUIDE</p>
          <h2>오시는 길</h2>
        </div>
        
        <div className="location-content">
          <div className="location-info">
            <div className="info-item">
              <h3>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                  <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                주소
              </h3>
              <p>부산광역시 부산진구 새싹로14번길 14<br/>M메디컬빌딩 6층</p>
              <p className="location-highlight">서면역 13번 출구 도보 2분</p>
              <p className="parking">M메디컬빌딩 내 기계식 주차 가능</p>
            </div>
            
            <div className="info-item">
              <h3>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                진료시간
              </h3>
              <div className="hours">
                <div className="hour-row">
                  <span className="day">평일</span>
                  <span className="time">PM 01:00 ~ PM 09:00</span>
                  <span className="note">(접수마감 20:30)</span>
                </div>
                <div className="hour-row">
                  <span className="day">토요일</span>
                  <span className="time">AM 11:00 ~ PM 06:00</span>
                  <span className="note">(접수마감 17:30)</span>
                </div>
              </div>
              <ul className="hour-notes">
                <li>공휴일 단축진료, 일요일 휴진</li>
                <li>점심시간 없이 정상진료</li>
                <li>평일 야간진료</li>
              </ul>
            </div>
            
            <div className="info-item">
              <h3>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                </svg>
                전화안내
              </h3>
              <a href="tel:051-802-1436" className="phone">051-802-1436</a>
            </div>
          </div>
          
          <div className="map-buttons">
            <a href="https://place.map.kakao.com/" target="_blank" rel="noopener noreferrer" className="map-btn kakao">
              <span>카카오맵</span>
            </a>
            <a href="https://map.naver.com/" target="_blank" rel="noopener noreferrer" className="map-btn naver">
              <span>네이버지도</span>
            </a>
            <a href="https://maps.google.com/" target="_blank" rel="noopener noreferrer" className="map-btn google">
              <span>구글지도</span>
            </a>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section cta">
        <div className="cta-content">
          <h2>모린의 완벽함은<br/>당신과 함께 증명됩니다</h2>
          <p>지금 바로 상담을 시작하세요</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <p className="footer-name">모린의원</p>
          <p>부산광역시 부산진구 새싹로14번길 14 M메디컬빌딩 6층</p>
          <p>대표자: 이후상 | 사업자등록번호: 503-78-00551</p>
          <p>전화: 051-802-1436 | 팩스: 051-802-1437</p>
          <p className="copyright">© 2026 모린의원. All Rights Reserved.</p>
        </div>
      </footer>

      {/* Fixed Bottom CTA */}
      <div className="fixed-cta">
        <a 
          href="https://talk.naver.com/ct/wc4umn" 
          target="_blank" 
          rel="noopener noreferrer"
          className="cta-btn chat"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3c5.5 0 10 3.58 10 8s-4.5 8-10 8c-1.24 0-2.43-.18-3.53-.5C5.55 21 2 21 2 21c2.33-2.33 2.7-3.9 2.75-4.5C3.05 15.07 2 13.13 2 11c0-4.42 4.5-8 10-8z"/>
          </svg>
          <span>채팅 상담</span>
        </a>
        <a 
          href="https://booking.naver.com/booking/13/bizes/YOUR_BOOKING_ID" 
          target="_blank" 
          rel="noopener noreferrer"
          className="cta-btn book"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM9 10H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm-8 4H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z"/>
          </svg>
          <span>방문 예약</span>
        </a>
      </div>
    </>
  )
}

export default App
