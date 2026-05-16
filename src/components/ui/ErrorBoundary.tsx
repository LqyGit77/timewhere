import { Component, type ReactNode, type ErrorInfo } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback

      return (
        <div className="flex flex-col items-center justify-center py-20 px-5 text-center animate-fade-in">
          <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mb-4">
            <AlertTriangle size={28} className="text-red-400" />
          </div>
          <h2 className="text-lg font-serif font-bold text-stone-700 dark:text-stone-300 mb-2">
            页面渲染异常
          </h2>
          <p className="text-sm font-sans text-stone-400 max-w-xs mb-6">
            该区域遇到了意外错误，已自动捕获，不影响其他功能。
          </p>
          <button
            onClick={this.handleRetry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-warm-600 text-white text-sm font-sans font-medium
              hover:bg-warm-700 active:bg-warm-800 transition-colors cursor-pointer"
          >
            <RefreshCw size={15} />
            重试
          </button>
          {this.state.error && (
            <details className="mt-4 text-left max-w-md">
              <summary className="text-xs font-sans text-stone-400 cursor-pointer hover:text-stone-500">
                错误详情
              </summary>
              <pre className="mt-2 text-xs font-mono text-red-500 bg-red-50 dark:bg-red-900/10 p-3 rounded-lg overflow-auto max-h-32">
                {this.state.error.message}
              </pre>
            </details>
          )}
        </div>
      )
    }

    return this.props.children
  }
}
