import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'NutriTrack | Log Meal' };

const quickFoods = [
  { name: 'Chicken Breast 100g', calories: 165, emoji: '🍗' },
  { name: 'Brown Rice 100g', calories: 112, emoji: '🍚' },
  { name: 'Broccoli 100g', calories: 34, emoji: '🥦' },
  { name: 'Egg', calories: 78, emoji: '🥚' },
  { name: 'Banana', calories: 89, emoji: '🍌' },
  { name: 'Greek Yogurt 150g', calories: 133, emoji: '🫙' }
];

export default function LogPage() {
  return (
    <PageContainer pageTitle='Log Meal' pageDescription='Add what you ate via voice or text'>
      <div className='flex flex-col gap-4'>
        <Card>
          <CardHeader>
            <CardTitle>What did you eat?</CardTitle>
            <CardDescription>
              Describe your meal naturally, e.g. &ldquo;2 eggs and a slice of toast&rdquo;
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='bg-muted/50 flex min-h-[120px] items-center justify-center rounded-lg border-2 border-dashed p-4'>
              <p className='text-muted-foreground text-sm'>Voice + text input coming soon</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Add</CardTitle>
            <CardDescription>Frequently logged foods</CardDescription>
          </CardHeader>
          <CardContent className='grid grid-cols-2 gap-2 md:grid-cols-3'>
            {quickFoods.map((food) => (
              <div
                key={food.name}
                className='hover:bg-accent flex cursor-pointer items-center gap-2 rounded-lg border p-3 transition-colors'
              >
                <span className='text-xl'>{food.emoji}</span>
                <div className='min-w-0'>
                  <p className='truncate text-sm font-medium'>{food.name}</p>
                  <p className='text-muted-foreground text-xs'>{food.calories} kcal</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
