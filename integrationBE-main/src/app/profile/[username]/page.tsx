"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { User, Post, Reel } from "@/lib/types";
import { CURRENT_USER } from "@/lib/mock-data";
import Link from "next/link";

type Tab = "posts" | "reels" | "saved";

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [reels, setReels] = useState<Reel[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("posts");
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/profile/${username}`)
      .then((res) => res.json())
      .then(({ user: u, posts: p }) => {
        setUser(u);
        setPosts(p);
      })
      .finally(() => setLoading(false));
  }, [username]);

  async function handleFollow() {
    const res = await fetch(`/api/profile/${username}/follow`, { method: "POST" });
    const data = await res.json();
    setIsFollowing(data.isFollowing);
    setUser((u) =>
      u
        ? {
            ...u,
            followersCount: u.followersCount + (data.isFollowing ? 1 : -1),
          }
        : u
    );
  }

  async function handleTabClick(tab: Tab) {
    setActiveTab(tab);
    if (tab === "reels" && reels.length === 0) {
      const data = await fetch(`/api/profile/${username}/reels`).then((r) => r.json());
      setReels(data);
    }
  }

  if (loading) return <div className="flex justify-center py-20 text-gray-400">Loading profile…</div>;
  if (!user) return <div className="flex justify-center py-20 text-gray-400">User not found.</div>;

  const isOwn = username === CURRENT_USER.username;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex gap-8 md:gap-16 items-start mb-8">
        <div className="flex-shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={user.avatar}
            alt={user.username}
            className="w-20 h-20 md:w-36 md:h-36 rounded-full object-cover border border-gray-200"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h1 className="text-xl font-light">{user.username}</h1>
            {user.isVerified && (
              <svg viewBox="0 0 24 24" fill="#3b82f6" className="w-5 h-5" aria-label="Verified">
                <path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
              </svg>
            )}
            {isOwn ? (
              <Link href="/profile/edit" className="px-4 py-1.5 text-sm font-semibold bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                Edit profile
              </Link>
            ) : (
              <>
                <button
                  onClick={handleFollow}
                  className={`px-6 py-1.5 text-sm font-semibold rounded-lg transition-colors ${
                    isFollowing
                      ? "bg-gray-100 hover:bg-gray-200 text-gray-900"
                      : "bg-blue-500 text-white hover:bg-blue-600"
                  }`}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>
                <Link href="/messages" className="px-4 py-1.5 text-sm font-semibold bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                  Message
                </Link>
              </>
            )}
          </div>

          <div className="flex gap-6 mb-4">
            <div>
              <span className="font-semibold">{user.postsCount.toLocaleString()}</span>
              <span className="text-sm text-gray-500 ml-1">posts</span>
            </div>
            <button className="hover:opacity-70" onClick={() => fetch(`/api/profile/${username}/followers`)}>
              <span className="font-semibold">{user.followersCount.toLocaleString()}</span>
              <span className="text-sm text-gray-500 ml-1">followers</span>
            </button>
            <button className="hover:opacity-70" onClick={() => fetch(`/api/profile/${username}/following`)}>
              <span className="font-semibold">{user.followingCount.toLocaleString()}</span>
              <span className="text-sm text-gray-500 ml-1">following</span>
            </button>
          </div>

          <div>
            <p className="font-semibold text-sm">{user.name}</p>
            {user.bio && <p className="text-sm whitespace-pre-line mt-0.5">{user.bio}</p>}
            {user.website && (
              <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-900 font-semibold hover:underline mt-0.5 block">
                {user.website.replace(/^https?:\/\//, "")}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-t border-gray-200 flex justify-center gap-10 mb-6">
        <button
          onClick={() => handleTabClick("posts")}
          className={`flex items-center gap-1.5 py-3 border-t-2 text-xs font-semibold uppercase tracking-widest transition-colors ${
            activeTab === "posts" ? "border-gray-900 text-gray-900" : "border-transparent text-gray-400"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
          </svg>
          Posts
        </button>
        <button
          onClick={() => handleTabClick("reels")}
          className={`flex items-center gap-1.5 py-3 border-t-2 text-xs font-semibold uppercase tracking-widest transition-colors ${
            activeTab === "reels" ? "border-gray-900 text-gray-900" : "border-transparent text-gray-400"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 9h17.25c1.035 0 1.875.84 1.875 1.875v9.75c0 1.036-.84 1.875-1.875 1.875H3.375A1.875 1.875 0 011.5 20.625v-9.75C1.5 9.839 2.34 9 3.375 9z" />
          </svg>
          Reels
        </button>
        {isOwn && (
          <button
            onClick={() => handleTabClick("saved")}
            className={`flex items-center gap-1.5 py-3 border-t-2 text-xs font-semibold uppercase tracking-widest transition-colors ${
              activeTab === "saved" ? "border-gray-900 text-gray-900" : "border-transparent text-gray-400"
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
            </svg>
            Saved
          </button>
        )}
      </div>

      {/* Posts grid */}
      {activeTab === "posts" && (
        posts.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
            <p className="font-semibold text-lg">No posts yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-0.5">
            {posts.map((post) => (
              <div key={post.id} className="relative aspect-square group cursor-pointer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.imageUrl}
                  alt={post.caption}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6">
                  <span className="text-white font-semibold text-sm flex items-center gap-1">
                    <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                      <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                    </svg>
                    {post.likesCount.toLocaleString()}
                  </span>
                  <span className="text-white font-semibold text-sm flex items-center gap-1">
                    <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                      <path fillRule="evenodd" d="M12 2.25c-2.429 0-4.817.178-7.152.521C2.87 3.061 1.5 4.795 1.5 6.741v6.018c0 1.946 1.37 3.68 3.348 3.97.877.129 1.761.234 2.652.316V21a.75.75 0 001.28.53l4.184-4.183a.39.39 0 01.266-.112c2.006-.05 3.982-.22 5.922-.506 1.978-.29 3.348-2.023 3.348-3.97V6.741c0-1.947-1.37-3.68-3.348-3.97A49.145 49.145 0 0012 2.25z" clipRule="evenodd" />
                    </svg>
                    {post.commentsCount.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Reels grid */}
      {activeTab === "reels" && (
        reels.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
            <p className="font-semibold text-lg">No reels yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-0.5">
            {reels.map((reel) => (
              <div key={reel.id} className="relative aspect-square group cursor-pointer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={reel.thumbnailUrl}
                  alt={reel.caption}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="white" className="w-8 h-8">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <div className="absolute bottom-2 left-2 flex items-center gap-1">
                  <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  <span className="text-white text-xs font-medium">{reel.viewsCount.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Saved grid */}
      {activeTab === "saved" && isOwn && (
        <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
          <p className="font-semibold text-lg">Saved posts</p>
          <div className="grid grid-cols-3 gap-0.5 w-full">
            {posts.filter((p) => p.isSaved).map((post) => (
              <div key={post.id} className="relative aspect-square group cursor-pointer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.imageUrl}
                  alt={post.caption}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
