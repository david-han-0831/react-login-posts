
import "./App.css"
import { useState } from "react"
import { auth, db } from './firebase'
import { createUserWithEmailAndPassword } from "firebase/auth"
import { doc, setDoc, Timestamp } from 'firebase/firestore'


export default function App() {
  const [formData, setFormData ] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nickname: ''
  })

  const [message, setMessage] = useState("")

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    console.log(formData)
  }

  const handleSubmit = async (e) => {
    e.preventDefault() // 새로고침 방지

    const { email, password, confirmPassword, nickname } = formData


    try {

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      )

      const user = userCredential.user
      alert(user)


      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        nickname,
        createdAt: Timestamp.now()
      })

      alert('가입이 완료되었습니다')
      setMessage('회원간 성공, Firestore에 저장되었습니다.')
      setFormData({email: '', password: '', confirmPassword: '', nickname: ''})
    } catch (error) {
      alert('회원가입 오류:', error)
      setMessage('회원가입 실패:' + error.message)
    }




  }

  return (
    <div className="app-container">
      <form className="signup-form" onSubmit={handleSubmit}>
        <h2>회원가입</h2>


        <input
          type="email"  
          name="email"
          placeholder="이메일을 입력하세요"
          value={formData.email}
          onChange={handleChange}
        />

        <input 
          type="password"
          name="password"
          placeholder="비밀번호를 입력하세요"
          value={formData.password}
          onChange={handleChange}
        />
        <input 
          type="password"
          name="confirmPassword"
          placeholder="비밀번호 확인"
          value={formData.confirmPassword}
          onChange={handleChange}
        />
        <input 
          type="text"
          name="nickname"
          placeholder="닉네임"
          value={formData.nickname}
          onChange={handleChange}
        />
        
        <button type="submit">가입하기</button>
        
        {message && <p className="message">{message}</p>}

      </form>

      
    </div>
  )
}