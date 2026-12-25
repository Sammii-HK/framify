"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useUser } from "@auth0/nextjs-auth0/client";

const plain = "text-gray-700 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800";

export default function Navigation() {
	const pathname = usePathname();
	const { user, isLoading } = useUser();
	const menu = useRef<HTMLDetailsElement>(null);

	// Close the phone menu once they have gone somewhere.
	useEffect(() => {
		if (menu.current) menu.current.open = false;
	}, [pathname]);

	const links = [
		{ href: "/templates", label: "Templates" },
		{ href: "/guides", label: "Guides" },
		...(user ? [{ href: "/dashboard", label: "Dashboard" }] : []),
	];
	const items = (
		<>
			{links.map((l) => (
				<Link key={l.href} href={l.href} className={`px-4 py-2 rounded-lg font-medium transition-all ${pathname?.startsWith(l.href) ? "text-brand-700 dark:text-brand-400 bg-brand-50 dark:bg-neutral-800" : plain}`}>
					{l.label}
				</Link>
			))}
			{!isLoading && (
				<a href={user ? "/auth/logout" : "/auth/login"} className={`px-4 py-2 rounded-lg font-medium transition-all ${plain}`}>
					{user ? "Log out" : "Log in"}
				</a>
			)}
		</>
	);

	return (
		<nav aria-label="Main" className="border-b border-gray-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-sm sticky top-0 z-40">
			<div className="container mx-auto px-4 py-3 md:py-4 max-w-7xl flex items-center justify-between gap-2">
				<Link href="/" className="text-xl md:text-2xl font-bold text-brand-600 hover:text-brand-700 transition-colors">
					CraftMyPage
				</Link>
				<div className="flex items-center gap-2 md:gap-4">
					<div className="hidden md:flex items-center gap-2">{items}</div>
					<Link href="/generate" className="px-4 py-2 rounded-lg font-medium whitespace-nowrap bg-brand-600 text-white hover:bg-brand-700 transition-all">
						Build your site
					</Link>
					<details ref={menu} className="relative md:hidden">
						<summary className={`list-none [&::-webkit-details-marker]:hidden cursor-pointer px-3 py-2 rounded-lg font-medium ${plain}`}>Menu</summary>
						<div className="absolute right-0 mt-2 w-48 flex flex-col gap-1 rounded-xl border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-2 shadow-lg">{items}</div>
					</details>
				</div>
			</div>
		</nav>
	);
}
