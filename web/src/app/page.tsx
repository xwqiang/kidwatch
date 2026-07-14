import { cookies } from "next/headers";
import Link from "next/link";

export default async function HomePage() {
  const cookieStore = await cookies();
  const hasSession = cookieStore.has("kidwatch_session");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 px-6">
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-white text-5xl shadow-lg">
          📺
        </div>
        <h1 className="text-4xl font-bold text-gray-900">KidWatch</h1>
        <p className="mt-3 text-lg text-gray-600">安全的儿童视频观看平台</p>
        <p className="mt-1 text-sm text-gray-400">家长发布 · 孩子观看 · 纯净体验</p>
      </div>

      <div className="mt-10 grid w-full max-w-md gap-4">
        {hasSession ? (
          <>
            <Link
              href="/admin"
              className="rounded-2xl bg-orange-500 px-8 py-5 text-center font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
            >
              进入家长后台
            </Link>
            <Link
              href="/watch"
              className="rounded-2xl bg-blue-500 px-8 py-5 text-center font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-600"
            >
              进入儿童观看
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/setup?next=/admin"
              className="rounded-2xl bg-orange-500 px-8 py-5 text-center font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
            >
              家长端 · 登录
            </Link>
            <Link
              href="/setup?mode=register&next=/admin"
              className="rounded-2xl border-2 border-orange-200 bg-white px-8 py-5 text-center font-semibold text-orange-600 transition hover:bg-orange-50"
            >
              家长端 · 注册新账户
            </Link>
            <Link
              href="/setup?next=/watch"
              className="rounded-2xl bg-blue-500 px-8 py-5 text-center font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-600"
            >
              儿童端 · 登录
            </Link>
          </>
        )}
      </div>

      <div className="mt-16 grid max-w-lg grid-cols-3 gap-6 text-center">
        {[
          { icon: "❤️", title: "抖音收藏", desc: "App 内收藏" },
          { icon: "📋", title: "一键导入", desc: "Cookie 同步" },
          { icon: "🌐", title: "Web 观看", desc: "纯净播放" },
        ].map((item) => (
          <div key={item.title}>
            <div className="text-3xl">{item.icon}</div>
            <p className="mt-2 text-sm font-medium text-gray-700">{item.title}</p>
            <p className="text-xs text-gray-400">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
