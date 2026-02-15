import { useEffect, useState } from 'react'
import { FaBook, FaChartLine, FaCheckCircle,FaDownload, FaGraduationCap, FaUsers } from 'react-icons/fa'
import { toast } from 'react-toastify'

import axiosInstance from '../../Helpers/AxiosInstance'
import HomeLayout from '../../layouts/HomeLayout'

const Reports = () => {
  const [quizReport, setQuizReport] = useState([])
  const [certificateReport, setCertificateReport] = useState([])
  const [learningProgress, setLearningProgress] = useState(null)
  const [courseCompletion, setCourseCompletion] = useState(null)
  const [userPerformance, setUserPerformance] = useState([])
  const [activeTab, setActiveTab] = useState('quiz')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    setLoading(true)
    try {
      const quizResponse = await axiosInstance.get('/reports/quizzes')
      const certResponse = await axiosInstance.get('/reports/certificates')
      const progressResponse = await axiosInstance.get('/reports/learning-progress')
      const completionResponse = await axiosInstance.get('/reports/course-completion')
      const perfResponse = await axiosInstance.get('/reports/user-performance')
      
      setQuizReport(quizResponse.data?.report || [])
      setCertificateReport(certResponse.data?.report || [])
      setLearningProgress(progressResponse.data || { summary: {}, report: [] })
      setCourseCompletion(completionResponse.data || { summary: {}, report: [] })
      setUserPerformance(perfResponse.data?.report || [])
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load reports')
    } finally {
      setLoading(false)
    }
  }

  const exportReport = async (reportType) => {
    try {
      const response = await axiosInstance.get(`/reports/export/${reportType}`, {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${reportType}-report.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('Report exported successfully')
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to export report')
    }
  }

  const tabs = [
    { id: 'quiz', label: 'Quiz Performance', icon: FaChartLine },
    { id: 'certificate', label: 'Certificates', icon: FaGraduationCap },
    { id: 'progress', label: 'Learning Progress', icon: FaBook },
    { id: 'completion', label: 'Course Completion', icon: FaCheckCircle },
    { id: 'performance', label: 'User Performance', icon: FaUsers }
  ]

  return (
    <HomeLayout>
      <div className="min-h-screen px-6 py-10 pb-24">
        <h1 className="text-3xl font-bold mb-6">Admin Reports</h1>

        {/* Tabs */}
        <div className="tabs tabs-boxed mb-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`tab ${activeTab === tab.id ? 'tab-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <tab.icon className="mr-2" /> {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : (
          <>
            {/* Quiz Performance Report */}
            {activeTab === 'quiz' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Quiz Performance</h2>
                  <button className="btn btn-sm btn-outline" onClick={() => exportReport('quiz-performance')}>
                    <FaDownload className="mr-2" /> Export CSV
                  </button>
                </div>
                {quizReport.length === 0 ? (
                  <p>No quiz data yet.</p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {quizReport.map((row) => (
                      <div key={row._id} className="border rounded-lg p-4">
                        <p className="text-sm text-gray-500">Course: {row.courseTitle || 'Unknown'}</p>
                        <p className="text-sm text-gray-500">Quiz: {row.quizTitle || 'Unknown'}</p>
                        <p>Attempts: {row.attempts}</p>
                        <p>Pass Rate: {Math.round(row.passRate)}%</p>
                        <p>Avg Score: {Math.round(row.avgScore || 0)} / {Math.round(row.avgMaxScore || 0)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Certificate Report */}
            {activeTab === 'certificate' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Certificate Issuance</h2>
                  <button className="btn btn-sm btn-outline" onClick={() => exportReport('certificate-issuance')}>
                    <FaDownload className="mr-2" /> Export CSV
                  </button>
                </div>
                {certificateReport.length === 0 ? (
                  <p>No certificates issued yet.</p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {certificateReport.map((row) => (
                      <div key={row._id} className="border rounded-lg p-4">
                        <p className="text-sm text-gray-500">Course: {row.courseTitle || 'Unknown'}</p>
                        <p>Issued: {row.issuedCount}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Learning Progress Report */}
            {activeTab === 'progress' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Learning Progress</h2>
                  <button className="btn btn-sm btn-outline" onClick={() => exportReport('learning-progress')}>
                    <FaDownload className="mr-2" /> Export CSV
                  </button>
                </div>
                
                {/* Summary Cards */}
                {learningProgress?.summary && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-100 rounded-lg p-4">
                      <p className="text-sm text-blue-600">Total Enrollments</p>
                      <p className="text-2xl font-bold">{learningProgress.summary.totalEnrollments || 0}</p>
                    </div>
                    <div className="bg-green-100 rounded-lg p-4">
                      <p className="text-sm text-green-600">Avg Progress</p>
                      <p className="text-2xl font-bold">{learningProgress.summary.avgProgress || 0}%</p>
                    </div>
                    <div className="bg-purple-100 rounded-lg p-4">
                      <p className="text-sm text-purple-600">Completed</p>
                      <p className="text-2xl font-bold">{learningProgress.summary.completedCount || 0}</p>
                    </div>
                    <div className="bg-orange-100 rounded-lg p-4">
                      <p className="text-sm text-orange-600">Completion Rate</p>
                      <p className="text-2xl font-bold">{learningProgress.summary.completionPercentage || 0}%</p>
                    </div>
                  </div>
                )}

                {learningProgress?.report?.length === 0 ? (
                  <p>No learning progress data yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>User</th>
                          <th>Email</th>
                          <th>Progress</th>
                          <th>Completed</th>
                          <th>Total</th>
                          <th>Rate</th>
                          <th>Courses</th>
                        </tr>
                      </thead>
                      <tbody>
                        {learningProgress?.report?.map((row) => (
                          <tr key={row._id}>
                            <td>{row.userName || 'Unknown'}</td>
                            <td>{row.userEmail || '-'}</td>
                            <td>{row.totalProgress}%</td>
                            <td>{row.completedLessons}</td>
                            <td>{row.totalLessons}</td>
                            <td>{row.completionRate}%</td>
                            <td>{row.coursesEnrolled}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Course Completion Analytics */}
            {activeTab === 'completion' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Course Completion Analytics</h2>
                  <button className="btn btn-sm btn-outline" onClick={() => exportReport('course-completion')}>
                    <FaDownload className="mr-2" /> Export CSV
                  </button>
                </div>

                {/* Summary Cards */}
                {courseCompletion?.summary && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-100 rounded-lg p-4">
                      <p className="text-sm text-blue-600">Total Enrollments</p>
                      <p className="text-2xl font-bold">{courseCompletion.summary.totalEnrollments || 0}</p>
                    </div>
                    <div className="bg-green-100 rounded-lg p-4">
                      <p className="text-sm text-green-600">Overall Progress</p>
                      <p className="text-2xl font-bold">{courseCompletion.summary.overallProgress || 0}%</p>
                    </div>
                    <div className="bg-purple-100 rounded-lg p-4">
                      <p className="text-sm text-purple-600">Completed</p>
                      <p className="text-2xl font-bold">{courseCompletion.summary.totalCompleted || 0}</p>
                    </div>
                    <div className="bg-orange-100 rounded-lg p-4">
                      <p className="text-sm text-orange-600">Completion Rate</p>
                      <p className="text-2xl font-bold">{courseCompletion.summary.overallCompletionRate || 0}%</p>
                    </div>
                  </div>
                )}

                {courseCompletion?.report?.length === 0 ? (
                  <p>No course completion data yet.</p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {courseCompletion?.report?.map((row) => (
                      <div key={row._id} className="border rounded-lg p-4">
                        <p className="font-semibold">{row.courseTitle || 'Unknown'}</p>
                        <p className="text-sm text-gray-500">{row.courseCategory || 'Uncategorized'}</p>
                        <div className="mt-2">
                          <p>Enrollments: {row.totalEnrollments}</p>
                          <p>Completed: {row.completedCount}</p>
                          <p>Completion Rate: {row.completionRate}%</p>
                          <p>Avg Progress: {row.avgProgress}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* User Performance Metrics */}
            {activeTab === 'performance' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">User Performance Metrics</h2>
                  <button className="btn btn-sm btn-outline" onClick={() => exportReport('user-performance')}>
                    <FaDownload className="mr-2" /> Export CSV
                  </button>
                </div>

                {userPerformance.length === 0 ? (
                  <p>No user performance data yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Role</th>
                          <th>Department</th>
                          <th>Quizzes</th>
                          <th>Pass Rate</th>
                          <th>Avg Score</th>
                          <th>Certificates</th>
                          <th>Courses Completed</th>
                          <th>Avg Progress</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userPerformance.map((user, idx) => (
                          <tr key={idx}>
                            <td>
                              <div>{user.name}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </td>
                            <td>{user.role}</td>
                            <td>{user.department}</td>
                            <td>{user.totalQuizzes}</td>
                            <td>{user.quizPassRate}%</td>
                            <td>{user.avgQuizScore}%</td>
                            <td>{user.certificatesEarned}</td>
                            <td>{user.coursesCompleted}</td>
                            <td>{user.avgCourseProgress}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </HomeLayout>
  )
}

export default Reports
