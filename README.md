# 게시판 웹 애플리케이션

Firebase와 React를 사용한 게시판 웹 애플리케이션입니다. 로그인, 회원가입, 게시글 작성/수정/삭제, 이미지 업로드 기능과 Gemini AI를 활용한 글쓰기 도움 기능을 제공합니다.

## 주요 기능

- 🔐 Firebase Authentication을 통한 사용자 인증
- 📝 게시글 작성, 수정, 삭제, 조회
- 🖼️ 이미지 업로드 및 관리 (최대 5개)
- 🤖 Gemini AI를 활용한 글쓰기 도움
  - 제목 개선 제안
  - 내용 확장 및 개선
  - 글쓰기 아이디어 제안
  - 문법 및 스타일 검사

## 기술 스택

- **Frontend**: React 19, React Router DOM
- **Backend**: Firebase (Firestore, Storage, Authentication)
- **AI**: Google Gemini API
- **Styling**: CSS3 (반응형 디자인)

## 설치 및 실행

### 1. 프로젝트 클론 및 의존성 설치

```bash
git clone <repository-url>
cd login
npm install
```

### 2. 환경 변수 설정

1. `env.example` 파일을 `.env`로 복사합니다:
```bash
cp env.example .env
```

2. `.env` 파일에서 Firebase와 Gemini API 설정을 입력합니다:

```env
# Firebase 설정 (Firebase Console에서 가져오기)
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
REACT_APP_FIREBASE_PROJECT_ID=your_firebase_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_firebase_app_id

# Gemini AI API 키 (Google AI Studio에서 발급)
REACT_APP_GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Firebase 프로젝트 설정

1. [Firebase Console](https://console.firebase.google.com/)에서 새 프로젝트 생성
2. Authentication 설정 (이메일/비밀번호 로그인 활성화)
3. Firestore Database 생성
4. Storage 설정
5. 웹 앱 등록 후 설정 정보를 `.env` 파일에 입력

### 4. Gemini API 키 발급

1. [Google AI Studio](https://makersuite.google.com/app/apikey)에서 API 키 발급
2. `.env` 파일에 `REACT_APP_GEMINI_API_KEY` 값 설정

### 5. 애플리케이션 실행

```bash
npm start
```

브라우저에서 [http://localhost:3000](http://localhost:3000)으로 접속합니다.

## 사용법

### 기본 기능
1. **회원가입/로그인**: 이메일과 비밀번호로 계정 생성 및 로그인
2. **게시글 작성**: 제목, 내용, 이미지(최대 5개) 입력 후 작성
3. **게시글 관리**: 본인이 작성한 게시글 수정/삭제 가능
4. **이미지 관리**: 게시글에 이미지 첨부 및 삭제

### AI 글쓰기 도우미
1. **제목 개선**: 입력한 제목을 더 매력적으로 개선
2. **내용 개선**: 작성한 내용을 더 풍부하고 읽기 좋게 확장
3. **아이디어 제안**: 글쓰기 주제 및 아이디어 제안
4. **문법 검사**: 문법, 맞춤법, 표현 검사 및 개선 제안

## 프로젝트 구조

```
src/
├── components/          # 재사용 가능한 컴포넌트
│   ├── Modal.js        # 모달 컴포넌트
│   └── ProtectedRoute.js # 인증 보호 라우트
├── contexts/           # React Context
│   └── AuthContext.js  # 인증 상태 관리
├── hooks/             # 커스텀 훅
│   └── useModal.js    # 모달 관리 훅
├── pages/             # 페이지 컴포넌트
│   ├── LoginPage.js   # 로그인 페이지
│   ├── SignupPage.js  # 회원가입 페이지
│   ├── BoardListPage.js # 게시판 목록
│   ├── BoardWritePage.js # 게시글 작성
│   └── BoardDetailPage.js # 게시글 상세
├── config/            # 설정 파일
│   └── gemini.js      # Gemini AI 설정
└── firebase.js        # Firebase 설정
```

## 빌드 및 배포

### 개발 빌드
```bash
npm run build
```

### 테스트 실행
```bash
npm test
```

---

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
