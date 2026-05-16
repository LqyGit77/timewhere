import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <p className="text-4xl font-bold text-stone-300 dark:text-stone-600 mb-4">404</p>
      <p className="text-stone-400 dark:text-stone-500 mb-6 font-sans">页面不存在</p>
      <Link to="/"><Button>返回首页</Button></Link>
    </div>
  )
}
