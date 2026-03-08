// React의 필요한 훅들과 Context API를 import합니다
// createContext: React Context를 생성하기 위한 함수
// useContext: Context의 값을 사용하기 위한 훅
// useState: 컴포넌트 상태를 관리하기 위한 훅
// useEffect: 컴포넌트의 생명주기와 관련된 작업을 처리하기 위한 훅
import React, { createContext, useContext, useState, useEffect } from 'react'
// Firebase의 auth와 firestore 인스턴스를 import합니다
import { auth, db } from '../firebase'
// Firebase Authentication의 필요한 함수들을 import합니다
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
// Firebase Firestore의 필요한 함수들을 import합니다
import { doc, getDoc } from 'firebase/firestore'

/**
 * AuthContext - 인증 관련 상태와 함수들을 전역적으로 공유하기 위한 React Context
 * 
 * 이 Context는 애플리케이션 전체에서 사용자 인증 상태와 관련된 정보를
 * 공유할 수 있게 해줍니다. Context API를 사용하여 prop drilling을 방지합니다.
 */
const AuthContext = createContext()

/**
 * useAuth 커스텀 훅 - AuthContext의 값을 쉽게 사용할 수 있게 해주는 훅
 * 
 * 이 훅을 사용하면 컴포넌트에서 AuthContext의 값을 쉽게 가져올 수 있습니다.
 * useContext를 직접 사용하는 것보다 더 간편하고 일관성 있는 방법입니다.
 * 
 * @returns {Object} AuthContext의 값 (currentUser, userInfo, login, logout)
 */
export const useAuth = () => {
  // useContext를 사용하여 AuthContext의 현재 값을 가져옵니다
  return useContext(AuthContext)
}

/**
 * AuthProvider 컴포넌트 - 인증 관련 상태와 로직을 제공하는 Provider 컴포넌트
 * 
 * 이 컴포넌트는 애플리케이션의 최상위에서 사용되어 모든 하위 컴포넌트들이
 * 인증 관련 상태와 함수들에 접근할 수 있게 해줍니다.
 * 
 * @param {Object} props - 컴포넌트 props
 * @param {React.ReactNode} props.children - Provider로 감싸질 하위 컴포넌트들
 */
export const AuthProvider = ({ children }) => {
  /**
   * 현재 로그인한 사용자의 정보를 저장하는 상태
   * Firebase Auth의 User 객체 또는 null을 저장합니다
   */
  const [currentUser, setCurrentUser] = useState(null)
  
  /**
   * 사용자의 추가 정보(닉네임 등)를 저장하는 상태
   * Firestore에서 가져온 사용자 정보를 저장합니다
   */
  const [userInfo, setUserInfo] = useState(null)
  
  /**
   * 인증 상태 확인이 완료되었는지를 나타내는 상태
   * 초기 로딩 상태를 관리하기 위해 사용됩니다
   */
  const [loading, setLoading] = useState(true)

  /**
   * 이메일과 비밀번호로 로그인하는 함수
   * 
   * @param {string} email - 사용자의 이메일 주소
   * @param {string} password - 사용자의 비밀번호
   * @returns {Promise<Object>} Firebase UserCredential 객체
   * @throws {Error} 로그인 실패 시 에러를 던집니다
   */
  const login = async (email, password) => {
    try {
      // Firebase Auth의 signInWithEmailAndPassword 함수를 사용하여 로그인
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      // 로그인 성공 시 UserCredential 객체를 반환
      return userCredential
    } catch (error) {
      // 로그인 실패 시 에러를 다시 던져서 호출한 곳에서 처리할 수 있게 합니다
      throw error
    }
  }

  /**
   * 현재 로그인한 사용자를 로그아웃시키는 함수
   * 
   * @throws {Error} 로그아웃 실패 시 에러를 던집니다
   */
  const logout = async () => {
    try {
      // Firebase Auth의 signOut 함수를 사용하여 로그아웃
      await signOut(auth)
    } catch (error) {
      // 로그아웃 실패 시 에러를 다시 던져서 호출한 곳에서 처리할 수 있게 합니다
      throw error
    }
  }

  /**
   * Firestore에서 사용자의 추가 정보를 가져오는 함수
   * 
   * @param {Object|null} user - Firebase User 객체 또는 null
   */
  const fetchUserInfo = async (user) => {
    // 사용자가 로그인되어 있는 경우에만 실행
    if (user) {
      try {
        // Firestore에서 해당 사용자의 문서를 참조합니다
        // 'users' 컬렉션에서 사용자의 UID를 문서 ID로 사용합니다
        const userDoc = await getDoc(doc(db, 'users', user.uid))
        
        // 문서가 존재하는지 확인
        if (userDoc.exists()) {
          // 문서가 존재하면 데이터를 가져와서 userInfo 상태에 저장
          setUserInfo(userDoc.data())
        }
      } catch (error) {
        // 사용자 정보 가져오기 실패 시 콘솔에 에러를 출력
        console.error('사용자 정보 가져오기 실패:', error)
      }
    } else {
      // 사용자가 로그아웃된 경우 userInfo를 null로 설정
      setUserInfo(null)
    }
  }

  /**
   * useEffect 훅을 사용하여 인증 상태 변화를 감지합니다
   * 
   * 컴포넌트가 마운트될 때 실행되며, 사용자의 로그인/로그아웃 상태 변화를
   * 실시간으로 감지하여 상태를 업데이트합니다.
   */
  useEffect(() => {
    /**
     * onAuthStateChanged는 Firebase Auth의 인증 상태 변화를 감지하는 함수입니다
     * 사용자가 로그인하거나 로그아웃할 때마다 콜백 함수가 실행됩니다
     * 
     * @param {Object|null} user - 현재 로그인한 사용자 객체 또는 null
     */
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      // 현재 사용자 상태를 업데이트
      setCurrentUser(user)
      // 사용자 정보를 Firestore에서 가져와서 업데이트
      await fetchUserInfo(user)
      // 로딩 상태를 false로 변경하여 인증 확인이 완료되었음을 표시
      setLoading(false)
    })

    /**
     * cleanup 함수 - 컴포넌트가 언마운트될 때 실행됩니다
     * onAuthStateChanged의 구독을 해제하여 메모리 누수를 방지합니다
     */
    return unsubscribe
  }, []) // 빈 의존성 배열을 사용하여 컴포넌트 마운트 시에만 실행되도록 합니다

  /**
   * Context Provider에 전달할 값들을 정의합니다
   * 
   * 이 객체의 모든 속성들이 하위 컴포넌트에서 useAuth 훅을 통해
   * 접근 가능하게 됩니다.
   */
  const value = {
    currentUser,  // 현재 로그인한 사용자 정보
    userInfo,     // 사용자의 추가 정보 (닉네임 등)
    login,        // 로그인 함수
    logout        // 로그아웃 함수
  }

  /**
   * JSX를 반환하여 Context Provider로 하위 컴포넌트들을 감쌉니다
   * 
   * loading이 false가 되면 (인증 상태 확인이 완료되면) children을 렌더링합니다.
   * 이렇게 하면 인증 상태가 확인되기 전까지는 아무것도 렌더링되지 않습니다.
   */
  return (
    <AuthContext.Provider value={value}>
      {/* 로딩이 완료되었을 때만 하위 컴포넌트들을 렌더링 */}
      {!loading && children}
    </AuthContext.Provider>
  )
}
