import { SignIn as ClerkSignIn } from '@clerk/nextjs';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'NutriTrack | Sign In'
};

export default function LoginPage() {
  return (
    <div className='relative flex min-h-screen flex-col items-center justify-center overflow-hidden md:grid lg:max-w-none lg:grid-cols-2 lg:px-0'>
      <div className='bg-primary relative hidden h-full flex-col p-10 text-primary-foreground lg:flex'>
        <div className='relative z-20 flex items-center text-lg font-bold'>
          <span className='text-2xl'>🥦</span>
          <span className='ml-2'>NutriTrack</span>
        </div>
        <div className='relative z-20 mt-auto'>
          <blockquote className='space-y-2'>
            <p className='text-lg'>
              &ldquo;Understanding what I eat changed everything. NutriTrack makes it
              effortless.&rdquo;
            </p>
            <footer className='text-primary-foreground/70 text-sm'>
              Alex M., lost 12 kg in 6 months
            </footer>
          </blockquote>
        </div>
      </div>

      <div className='flex h-full items-center justify-center p-4 lg:p-8'>
        <div className='flex w-full max-w-md flex-col items-center gap-6'>
          <div className='text-center lg:hidden'>
            <span className='text-4xl'>🥦</span>
            <h1 className='text-primary mt-2 text-2xl font-bold'>NutriTrack</h1>
          </div>
          <ClerkSignIn />
          <p className='text-muted-foreground text-center text-sm'>
            Don&apos;t have an account?{' '}
            <Link href='/register' className='text-primary font-medium hover:underline'>
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
