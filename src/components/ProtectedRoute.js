// React를 import합니다
import React from 'react'
// React Router의 Navigate 컴포넌트를 import합니다
// Navigate는 프로그래밍적으로 다른 페이지로 리다이렉트할 때 사용됩니다
import { Navigate } from 'react-router-dom'
// 인증 상태를 확인하기 위해 useAuth 훅을 import합니다
import { useAuth } from '../contexts/AuthContext'

/**
 * ProtectedRoute 컴포넌트 - 인증이 필요한 페이지를 보호하는 컴포넌트
 * 
 * 이 컴포넌트는 로그인이 필요한 페이지들을 보호하는 역할을 합니다.
 * 사용자가 로그인되어 있지 않으면 자동으로 로그인 페이지로 리다이렉트합니다.
 * 
 * 사용법:
 * <ProtectedRoute>
 *   <SomeProtectedComponent />
 * </ProtectedRoute>
 * 
 * @param {Object} props - 컴포넌트 props
 * @param {React.ReactNode} props.children - 보호할 컴포넌트들
 * @returns {React.ReactNode} 인증된 사용자에게는 children을, 그렇지 않으면 로그인 페이지로 리다이렉트
 */
export default function ProtectedRoute({ children }) {
  // useAuth 훅을 사용하여 현재 로그인한 사용자 정보를 가져옵니다
  // currentUser는 Firebase User 객체이거나 null입니다
  const { currentUser } = useAuth()
  
  /**
   * 조건부 렌더링을 사용하여 인증 상태에 따라 다른 컴포넌트를 렌더링합니다
   * 
   * - currentUser가 존재하면 (로그인되어 있으면): children을 렌더링
   * - currentUser가 null이면 (로그인되어 있지 않으면): Navigate 컴포넌트로 로그인 페이지로 리다이렉트
   */
  return currentUser ? children : <Navigate to="/login" />
}
