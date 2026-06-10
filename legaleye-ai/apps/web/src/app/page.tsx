'use client'

import { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, Shield, Zap, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/components/ui/use-toast'
import { apiClient } from '@/lib/api-client'
import { motion } from 'framer-motion'

export default function HomePage() {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const { toast } = useToast()

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: 10 * 1024 * 1024,
    onDrop: async (files) => {
      const file = files[0]
      if (!file) return

      const formData = new FormData()
      formData.append('contract', file)

      setUploading(true)
      setUploadProgress(0)

      try {
        const interval = setInterval(() => {
          setUploadProgress((prev) => Math.min(prev + 10, 90))
        }, 500)

        const response = await apiClient.post('/contracts/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1))
            setUploadProgress(percentCompleted)
          },
        })

        clearInterval(interval)
        setUploadProgress(100)

        toast({
          title: 'Success!',
          description: 'Contract uploaded successfully. Redirecting to analysis...',
          variant: 'default',
        })

        setTimeout(() => {
          window.location.href = `/dashboard/contract/${response.data.id}`
        }, 1500)
      } catch (error: any) {
        toast({
          title: 'Upload failed',
          description: error.response?.data?.message || 'Something went wrong',
          variant: 'destructive',
        })
      } finally {
        setUploading(false)
        setUploadProgress(0)
      }
    },
  })

  const features = [
    { icon: Shield, title: 'Risk Detection', description: 'Identifies 50+ risky clauses automatically' },
    { icon: Zap, title: '5-Minute Review', description: 'AI analyzes contracts in minutes, not days' },
    { icon: FileText, title: '20+ Contract Types', description: 'NDA, Employment, Service Agreements, etc.' },
    { icon: TrendingUp, title: 'Save $10k+/year', description: 'No need for expensive lawyers for basic review' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            LegalEye AI
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mt-4 max-w-3xl mx-auto">
            Your AI-powered legal assistant. Review contracts in 5 minutes, save thousands on legal fees.
          </p>

          <div className="mt-12 max-w-2xl mx-auto">
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-12 cursor-pointer transition-all ${
                isDragActive
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-blue-400 bg-white/50 backdrop-blur'
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              {uploading ? (
                <div className="space-y-4">
                  <Progress value={uploadProgress} className="w-full" />
                  <p className="text-sm text-gray-500">Uploading... {uploadProgress}%</p>
                </div>
              ) : (
                <>
                  <p className="text-lg font-medium text-gray-700">
                    {isDragActive ? 'Drop your contract here' : 'Drag & drop your contract'}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">PDF or DOCX up to 10MB</p>
                  <Button className="mt-4" variant="outline">
                    Browse files
                  </Button>
                </>
              )}
            </div>
          </div>
        </motion.div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow">
                <CardHeader>
                  <feature.icon className="w-10 h-10 text-blue-600 mb-2" />
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-24">
          <h2 className="text-3xl font-bold text-center mb-12">Simple, transparent pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <PricingCard
              title="Free"
              price="$0"
              description="Perfect for testing"
              features={['10 contracts/month', 'Basic risk analysis', 'Email support']}
              buttonVariant="outline"
            />
            <PricingCard
              title="Pro"
              price="$99"
              description="For growing businesses"
              features={['100 contracts/month', 'Advanced risk analysis', 'Priority support', 'Export reports', 'API access']}
              buttonVariant="default"
              popular
            />
            <PricingCard
              title="Enterprise"
              price="$499"
              description="For large organizations"
              features={['Unlimited contracts', 'Custom AI training', 'SLA guarantee', 'On-premise option', 'Dedicated account manager']}
              buttonVariant="outline"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function PricingCard({
  title,
  price,
  description,
  features,
  buttonVariant,
  popular = false,
}: {
  title: string
  price: string
  description: string
  features: string[]
  buttonVariant: 'default' | 'outline'
  popular?: boolean
}) {
  return (
    <Card className={`relative ${popular ? 'border-blue-500 shadow-xl' : ''}`}>
      {popular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm">Most Popular</span>
        </div>
      )}
      <CardHeader>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <div className="mt-4">
          <span className="text-4xl font-bold">{price}</span>
          <span className="text-gray-500">/month</span>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {features.map((feature, idx) => (
            <li key={idx} className="flex items-center text-sm">
              <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {feature}
            </li>
          ))}
        </ul>
        <Button className="w-full mt-6" variant={buttonVariant}>
          Get Started
        </Button>
      </CardContent>
    </Card>
  )
}
