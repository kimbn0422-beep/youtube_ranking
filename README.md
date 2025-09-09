# 🏆 오늘의 한국 인기 쇼츠 Top 10

YouTube Data API v3를 사용하여 한국의 오늘 인기 YouTube Shorts를 실시간으로 보여주는 MVP 웹 애플리케이션입니다.

## ✨ 주요 기능

- **실시간 데이터**: YouTube Data API v3를 통한 최신 인기 동영상 데이터
- **스마트 필터링**: 오늘 발행된 60초 이하의 쇼츠만 선별
- **반응형 디자인**: 모바일(1열), 태블릿(2열), 데스크톱(3열) 그리드 레이아웃
- **사용자 경험**: 로딩 상태, 에러 처리, 빈 상태 메시지
- **한국어 지원**: KST 시간대 기준 오늘 발행 동영상 필터링

## 🚀 시작하기

### 1. YouTube API 키 발급
1. [Google Cloud Console](https://console.cloud.google.com/)에 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. YouTube Data API v3 활성화
4. API 키 생성

### 2. API 키 설정
`script.js` 파일의 4번째 줄에서 `YOUR_API_KEY`를 실제 API 키로 교체:

```javascript
this.apiKey = 'YOUR_ACTUAL_API_KEY_HERE';
```

### 3. 실행
웹 서버를 통해 `index.html` 파일을 열어주세요:

```bash
# Python 3
python -m http.server 8000


# 또는 Live Server 확장 프로그램 사용 (VS Code)
```

브라우저에서 `http://localhost:8000`으로 접속하세요.

## 🎯 필터링 기준

### 쇼츠 식별
- **재생 시간**: 60초 이하
- **발행일**: 오늘 (KST 00:00-24:00)
- **쇼츠 태그**: 제목 또는 설명에 "#shorts" 포함
- **세로 썸네일**: 썸네일 비율이 세로형 (가로 < 세로)

### 정렬 및 제한
- **정렬**: 조회수 내림차순
- **제한**: 상위 10개 동영상

## 🎨 디자인 특징

### CSS 변수 시스템
```css
:root {
    --primary-color: #ff0000;      /* YouTube 빨간색 */
    --background-color: #0f0f0f;   /* 다크 테마 */
    --card-background: #1a1a1a;    /* 카드 배경 */
    --text-primary: #ffffff;       /* 주요 텍스트 */
    --text-secondary: #aaaaaa;     /* 보조 텍스트 */
}
```

### 반응형 그리드
- **모바일**: 1열 그리드
- **태블릿 (768px+)**: 2열 그리드  
- **데스크톱 (1024px+)**: 3열 그리드

## 🔧 기술 스택

- **HTML5**: 시맨틱 마크업
- **CSS3**: CSS Grid, Flexbox, CSS 변수
- **Vanilla JavaScript**: ES6+ 클래스, async/await
- **YouTube Data API v3**: 동영상 데이터

## 📱 브라우저 지원

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## ⚠️ 주의사항

1. **API 할당량**: YouTube Data API는 일일 할당량이 제한되어 있습니다
2. **CORS 정책**: 로컬 파일로 직접 열면 CORS 오류가 발생할 수 있습니다
3. **API 키 보안**: API 키를 공개 저장소에 커밋하지 마세요

## 🐛 문제 해결

### API 키 오류
```
YouTube API 키가 유효하지 않거나 할당량을 초과했습니다.
```
→ API 키를 확인하고 할당량을 확인하세요.

### CORS 오류
```
Access to fetch at 'https://www.googleapis.com/youtube/v3/...' from origin 'null' has been blocked by CORS policy
```
→ 웹 서버를 통해 실행하세요 (로컬 파일 직접 열기 불가).

### 빈 결과
```
오늘의 쇼츠가 없습니다
```
→ 오늘 한국에서 인기 있는 쇼츠가 없거나 필터링 조건에 맞는 동영상이 없습니다.

## 📄 라이선스

MIT License - 자유롭게 사용, 수정, 배포 가능합니다.

