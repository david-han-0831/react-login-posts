
// React를 import합니다
import React from 'react'
// React Router의 필요한 컴포넌트들을 import합니다
// BrowserRouter: HTML5 History API를 사용하는 라우터
// Routes: 여러 Route들을 그룹화하는 컨테이너
// Route: 특정 경로와 컴포넌트를 연결하는 컴포넌트
// Navigate: 프로그래밍적으로 다른 페이지로 리다이렉트하는 컴포넌트
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
// 인증 관련 상태와 함수를 제공하는 AuthProvider를 import합니다
import { AuthProvider } from './contexts/AuthContext'
// 인증이 필요한 페이지를 보호하는 ProtectedRoute 컴포넌트를 import합니다
import ProtectedRoute from './components/ProtectedRoute'
// 각 페이지 컴포넌트들을 import합니다
import LoginPage from './pages/LoginPage'           // 로그인 페이지
import SignupPage from './pages/SignupPage'         // 회원가입 페이지
import BoardListPage from './pages/BoardListPage'   // 게시판 목록 페이지
import BoardWritePage from './pages/BoardWritePage' // 게시글 작성 페이지
import BoardDetailPage from './pages/BoardDetailPage' // 게시글 상세 페이지
// 앱의 전역 스타일을 import합니다
import './App.css'

/**
 * App 컴포넌트 - 애플리케이션의 최상위 컴포넌트
 * 
 * 이 컴포넌트는 애플리케이션의 전체 구조를 정의합니다:
 * 1. AuthProvider로 인증 상태를 전역적으로 관리
 * 2. Router로 페이지 라우팅을 설정
 * 3. 각 경로별로 적절한 컴포넌트를 렌더링
 * 4. 인증이 필요한 페이지는 ProtectedRoute로 보호
 */
export default function App() {
  return (
    // AuthProvider로 전체 앱을 감싸서 인증 상태를 전역적으로 공유
    <AuthProvider>
      {/* BrowserRouter로 클라이언트 사이드 라우팅을 활성화 */}
      <Router>
        {/* 앱의 전체 컨테이너 */}
        <div className="app">
          {/* Routes 컴포넌트로 여러 Route들을 그룹화 */}
          <Routes>
            {/* 
              루트 경로("/")에 접근하면 자동으로 로그인 페이지로 리다이렉트
              replace 속성을 사용하여 브라우저 히스토리에 루트 경로를 남기지 않음
            */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            
            {/* 로그인 페이지 - 인증이 필요하지 않음 */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* 회원가입 페이지 - 인증이 필요하지 않음 */}
            <Route path="/signup" element={<SignupPage />} />
            
            <Route path="/board" element={<BoardListPage />} />
            {/* 
              게시판 목록 페이지 - 인증이 필요함
              ProtectedRoute로 감싸서 로그인하지 않은 사용자는 로그인 페이지로 리다이렉트
            */}
            <Route 
              path="/board" 
              element={
                <ProtectedRoute>
                  <BoardListPage />
                </ProtectedRoute>
              }
            />
            
            {/* 
              게시글 작성 페이지 - 인증이 필요함
              ProtectedRoute로 감싸서 로그인하지 않은 사용자는 로그인 페이지로 리다이렉트
            */}
            <Route 
              path="/board/write" 
              element={
                <ProtectedRoute>
                  <BoardWritePage />
                </ProtectedRoute>
              } 
            />
            
            {/* 
              게시글 상세 페이지 - 인증이 필요함
              :id는 동적 라우트 파라미터로, 게시글의 ID를 받아서 해당 게시글을 표시
              ProtectedRoute로 감싸서 로그인하지 않은 사용자는 로그인 페이지로 리다이렉트
            */}
            <Route 
              path="/board/:id" 
              element={
                <ProtectedRoute>
                  <BoardDetailPage />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}