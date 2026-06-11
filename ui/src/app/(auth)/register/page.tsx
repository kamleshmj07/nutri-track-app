import { SignUp as ClerkSignUp } from '@clerk/nextjs';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'NutriTrack | Get Started'
};

export default function RegisterPage() {
  return (
    <div className='relative flex min-h-screen flex-col items-center justify-center overflow-hidden md:grid lg:max-w-none lg:grid-cols-2 lg:px-0'>
      <div className='bg-primary relative hidden h-full flex-col p-10 text-primary-foreground lg:flex'>
        <div className='relative z-20 flex items-center text-lg font-bold'>
          <span className='text-2xl'>🥦</span>
          <span className='ml-2'>NutriTrack</span>
        </div>
        <div className='relative z-20 mt-auto space-y-4'>
          <h2 className='text-2xl font-bold'>Start your journey</h2>
          <ul className='text-primary-foreground/80 space-y-2'>
            <li>✓ Log meals with voice or text</li>
            <li>✓ Track macros automatically</li>
            <li>✓ See your progress over time</li>
            <li>✓ Personalized calorie goals</li>
          </ul>
        </div>
      </div>

      <div className='flex h-full items-center justify-center p-4 lg:p-8'>
        <div className='flex w-full max-w-md flex-col items-center gap-6'>
          <div className='text-center lg:hidden'>
            <span className='text-4xl'>🥦</span>
            <h1 className='text-primary mt-2 text-2xl font-bold'>NutriTrack</h1>
          </div>
          <ClerkSignUp />
          <p className='text-muted-foreground text-center text-sm'>
            Already have an account?{' '}
            <Link href='/login' className='text-primary font-medium hover:underline'>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
