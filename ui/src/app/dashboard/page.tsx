import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const DAILY_GOAL = 2000;
const CALORIES_LOGGED = 1340;

const macros = [
  { label: 'Protein', current: 72, goal: 150, unit: 'g' },
  { label: 'Carbs', current: 145, goal: 225, unit: 'g' },
  { label: 'Fat', current: 48, goal: 67, unit: 'g' }
];

const recentMeals = [
  { name: 'Oatmeal with Banana', time: '8:30 AM', calories: 320, emoji: '🌾' },
  { name: 'Grilled Chicken Salad', time: '12:45 PM', calories: 480, emoji: '🥗' },
  { name: 'Greek Yogurt', time: '3:00 PM', calories: 150, emoji: '🫙' },
  { name: 'Protein Bar', time: '5:30 PM', calories: 210, emoji: '🍫' }
];

export default function DashboardPage() {
  const remaining = DAILY_GOAL - CALORIES_LOGGED;
  const progress = Math.round((CALORIES_LOGGED / DAILY_GOAL) * 100);

  return (
    <PageContainer pageTitle='Today' pageDescription='Tuesday, June 10'>
      <div className='flex flex-col gap-4'>
        <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
          <Card className='col-span-2'>
            <CardHeader>
              <CardDescription>Calories Today</CardDescription>
              <CardTitle className='tabular-nums text-3xl font-semibold'>
                {CALORIES_LOGGED}
                <span className='text-muted-foreground text-lg font-normal'> / {DAILY_GOAL} kcal</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='bg-muted h-3 overflow-hidden rounded-full'>
                <div className='bg-primary h-3 rounded-full' style={{ width: `${progress}%` }} />
              </div>
              <p className='text-muted-foreground mt-2 text-sm'>{remaining} kcal remaining</p>
            </CardContent>
          </Card>

          {macros.map((macro) => (
            <Card key={macro.label}>
              <CardHeader>
                <CardDescription>{macro.label}</CardDescription>
                <CardTitle className='tabular-nums text-2xl font-semibold'>
                  {macro.current}
                  <span className='text-muted-foreground text-sm font-normal'>
                    /{macro.goal}
                    {macro.unit}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='bg-muted h-2 overflow-hidden rounded-full'>
                  <div
                    className='bg-primary h-2 rounded-full'
                    style={{ width: `${Math.round((macro.current / macro.goal) * 100)}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between'>
            <div>
              <CardTitle>Today&apos;s Meals</CardTitle>
              <CardDescription>4 meals logged</CardDescription>
            </div>
            <Badge variant='outline'>
              <Icons.trendingUp className='mr-1 h-3 w-3' />
              On track
            </Badge>
          </CardHeader>
          <CardContent className='space-y-3'>
            {recentMeals.map((meal) => (
              <div key={meal.name} className='flex items-center justify-between rounded-lg border p-3'>
                <div className='flex items-center gap-3'>
                  <span className='text-2xl'>{meal.emoji}</span>
                  <div>
                    <p className='text-sm font-medium'>{meal.name}</p>
                    <p className='text-muted-foreground text-xs'>{meal.time}</p>
                  </div>
                </div>
                <span className='tabular-nums text-sm font-semibold'>{meal.calories} kcal</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
