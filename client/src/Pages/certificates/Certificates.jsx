import { useEffect, useState } from 'react'
import { FaDownload, FaEnvelope, FaEye, FaFilePdf, FaImage } from 'react-icons/fa'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'

import axiosInstance from '../../Helpers/AxiosInstance'
import { getMyCertificates } from '../../Redux/slices/CertificateSlice'

const Certificates = () => {
  const dispatch = useDispatch()
  const certificates = useSelector((state) => state.certificate.certificates)
  const [downloading, setDownloading] = useState(null)
  const [sendingEmail, setSendingEmail] = useState(null)
  const [downloadFormat, setDownloadFormat] = useState('pdf')

  useEffect(() => {
    dispatch(getMyCertificates())
  }, [dispatch])

  const downloadCertificate = async (cert, format) => {
    try {
      setDownloading(cert._id)
      setDownloadFormat(format)
      
      const response = await axiosInstance.get(`/certificate/${cert._id}/download?format=${format}`, {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      const ext = format === 'pdf' ? 'pdf' : 'jpg'
      link.setAttribute('download', `certificate-${cert.certificateId}.${ext}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success(`Certificate downloaded as ${format.toUpperCase()}!`)
    } catch (error) {
      console.error('Download failed:', error)
      toast.error('Failed to download certificate')
    } finally {
      setDownloading(null)
    }
  }

  // View certificate using the download endpoint
  const viewCertificate = async (cert) => {
    try {
      toast.info("Loading certificate...")
      const response = await axiosInstance.get(`/certificate/${cert._id}/download?format=pdf`, {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('target', '_blank')
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('View failed:', error)
      // Fallback: try to open the template URL as PDF
      if (cert.file?.secure_url) {
        // Try to open with Google Docs viewer for PDFs
        const pdfUrl = cert.file.secure_url
        window.open(`https://docs.google.com/gview?embedded=1&url=${encodeURIComponent(pdfUrl)}`, '_blank')
      } else {
        toast.error('Failed to load certificate')
      }
    }
  }

  const sendCertificateEmail = async (cert) => {
    try {
      setSendingEmail(cert._id)
      const response = await axiosInstance.post(`/certificate/${cert._id}/email`)
      if (response.data.success) {
        toast.success('Certificate sent to your email!')
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to send email')
    } finally {
      setSendingEmail(null)
    }
  }

  return (
    <div className="min-h-screen px-6 py-10 pb-24">
      <h1 className="text-3xl font-bold mb-6">My Certificates</h1>
      
      {/* Download Format Selection */}
      <div className="mb-6 p-4 bg-base-200 rounded-lg">
        <span className="font-semibold mr-4">Download Format:</span>
        <label className="inline-flex items-center mr-4 cursor-pointer">
          <input 
            type="radio" 
            name="format" 
            value="pdf" 
            checked={downloadFormat === 'pdf'} 
            onChange={(e) => setDownloadFormat(e.target.value)}
            className="mr-2" 
          />
          <FaFilePdf className="inline mr-1 text-red-500" /> PDF
        </label>
        <label className="inline-flex items-center cursor-pointer">
          <input 
            type="radio" 
            name="format" 
            value="jpg" 
            checked={downloadFormat === 'jpg'} 
            onChange={(e) => setDownloadFormat(e.target.value)}
            className="mr-2" 
          />
          <FaImage className="inline mr-1 text-green-500" /> JPG
        </label>
      </div>

      {certificates.length === 0 ? (
        <p>No certificates issued yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {certificates.map((cert) => (
            <div key={cert._id} className="border rounded-lg p-4 shadow-sm bg-base-200">
              <h2 className="text-xl font-semibold">{cert.course?.title || 'Course'}</h2>
              <p className="text-sm text-gray-500">Certificate ID: {cert.certificateId}</p>
              <p className="text-sm text-gray-500">Issued: {new Date(cert.issuedAt).toLocaleDateString()}</p>
              <div className="mt-3 flex gap-3 flex-wrap">
                <button
                  onClick={() => viewCertificate(cert)}
                  className="btn btn-sm btn-primary"
                >
                  <FaEye className="mr-1" /> View
                </button>
                <div className="dropdown dropdown-end">
                  <label tabIndex={0} className="btn btn-sm btn-secondary">
                    <FaDownload className="mr-1" /> {downloading === cert._id ? 'Downloading...' : 'Download'}
                  </label>
                  <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-40">
                    <li>
                      <button 
                        onClick={() => downloadCertificate(cert, 'pdf')}
                        disabled={downloading === cert._id}
                        className="flex items-center"
                      >
                        <FaFilePdf className="mr-2 text-red-500" /> PDF
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => downloadCertificate(cert, 'jpg')}
                        disabled={downloading === cert._id}
                        className="flex items-center"
                      >
                        <FaImage className="mr-2 text-green-500" /> JPG
                      </button>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => sendCertificateEmail(cert)}
                  disabled={sendingEmail === cert._id}
                  className="btn btn-sm btn-info"
                >
                  <FaEnvelope className="mr-1" /> {sendingEmail === cert._id ? 'Sending...' : 'Email'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Certificates
