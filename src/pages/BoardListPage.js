import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { db } from '../firebase'
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore'
import { Link } from 'react-router-dom'
import './BoardListPage.css'

export default function BoardListPage() {
  const { currentUser, userInfo, logout } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'))
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const postsData = []
      querySnapshot.forEach((doc) => {
        postsData.push({
          id: doc.id,
          ...doc.data()
        })
      })
      setPosts(postsData)
      setLoading(false)
      console.log(postsData)
    })
    return () => unsubscribe()
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('로그아웃 실패:', error)
    }
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return ''
    const date = timestamp.toDate()
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="board-container">
        <div className="loading">로딩 중...</div>
      </div>
    )
  }

  return (
    <div className="board-container">
      <header className="board-header">
        <div className="header-content">
          <h1>게시판</h1>
          <div className="user-info">
            <span>안녕하세요, {userInfo?.nickname || currentUser?.email}님!</span>
            <button onClick={handleLogout} className="logout-btn">
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <main className="board-main">
        <div className="board-actions">
          <Link to="/board/write" className="write-btn">
            글쓰기
          </Link>
        </div>

        <div className="posts-list">
          {posts.length === 0 ? (
            <div className="no-posts">
              <p>아직 게시글이 없습니다.</p>
              <Link to="/board/write" className="write-first-btn">
                첫 번째 글을 작성해보세요!
              </Link>
            </div>
          ) : (
            <div className="posts-table">
              <div className="table-header">
                <div className="col-title">제목</div>
                <div className="col-author">작성자</div>
                <div className="col-date">작성일</div>
                <div className="col-views">조회수</div>
              </div>
              
              {posts.map((post) => (
                <Link key={post.id} to={`/board/${post.id}`} className="post-row">
                  <div className="col-title">
                    <span className="post-title">{post.title}</span>
                    {post.images && post.images.length > 0 && (
                      <span className="image-icon">📷</span>
                    )}
                  </div>
                  <div className="col-author">{post.authorNickname}</div>
                  <div className="col-date">{formatDate(post.createdAt)}</div>
                  <div className="col-views">{post.views || 0}</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

