import { useState, useEffect } from 'react';
import { useStudyContext } from '@/context/StudyContext';
import { Button } from '@/components/ui/button';
import SubjectCard from '@/components/ui/SubjectCard';
import { Plus } from 'lucide-react';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const Subjects = () => {
  const { subjects, createSubject } = useStudyContext();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    colorClass: 'border-blue-500'
  });

  useEffect(() => {
    createParticles();
    return () => {
      const container = document.getElementById('particles-container');
      if (container) container.innerHTML = '';
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createSubject(formData);
    setFormData({
      name: '',
      description: '',
      colorClass: 'border-blue-500'
    });
    setIsDialogOpen(false);
  };

  const colorOptions = [
    { value: 'border-blue-500', label: 'Blue' },
    { value: 'border-yellow-500', label: 'Yellow' },
    { value: 'border-green-500', label: 'Green' },
    { value: 'border-red-500', label: 'Red' },
    { value: 'border-purple-500', label: 'Purple' }
  ];

  const createParticles = () => {
    const colors = ['rgba(96, 165, 250, 0.6)', 'rgba(167, 139, 250, 0.6)', 'rgba(74, 222, 128, 0.6)', 'rgba(248, 113, 113, 0.6)', 'rgba(250, 204, 21, 0.6)'];
    const container = document.getElementById('particles-container');
    
    if (!container) return;
    
    container.innerHTML = '';
    
    for (let i = 0; i < 30; i++) {
      const particle = document.createElement('div');
      particle.classList.add('particle');
      
      const size = Math.random() * 15 + 5;
      const posX = Math.random() * 100;
      const posY = Math.random() * 100;
      const duration = Math.random() * 20 + 10;
      const delay = Math.random() * 5;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const directionX = (Math.random() - 0.5) * 2;
      const directionY = (Math.random() - 0.5) * 2;
      const rotation = Math.random() * 360;
      
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left = `${posX}%`;
      particle.style.top = `${posY}%`;
      particle.style.animationDuration = `${duration}s`;
      particle.style.animationDelay = `${delay}s`;
      particle.style.background = color;
      particle.style.opacity = Math.random() * 0.5 + 0.3;
      particle.style.setProperty('--direction-x', `${directionX}`);
      particle.style.setProperty('--direction-y', `${directionY}`);
      particle.style.setProperty('--rotation', `${rotation}deg`);
      
      container.appendChild(particle);
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* Particles background */}
      <div 
        id="particles-container" 
        className="absolute inset-0 overflow-hidden pointer-events-none z-0"
      />
      
      <style jsx global>{`
        @keyframes float {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 0.3;
          }
          50% {
            opacity: 0.8;
          }
          100% {
            transform: 
              translate(
                calc(var(--direction-x) * 100vw),
                calc(var(--direction-y) * 100vh)
              ) 
              rotate(var(--rotation));
            opacity: 0;
          }
        }
        .particle {
          position: absolute;
          border-radius: 50%;
          animation: float linear infinite;
          will-change: transform;
          filter: blur(1px);
        }
        @keyframes blink {
          0%, 20% { opacity: 0; }
          50% { opacity: 1; }
          100% { opacity: 0; }
        }
        .dot-animate {
          animation: blink 1.5s infinite;
        }
        .dot-delay-1 {
          animation-delay: 0.3s;
        }
        .dot-delay-2 {
          animation-delay: 0.6s;
        }
      `}</style>

      <div className="relative z-10">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Subjects<span className="dot-animate text-blue-600">.</span>
            <span className="dot-animate dot-delay-1 text-purple-500">.</span>
            <span className="dot-animate dot-delay-2 text-green-500">.</span>
          </h1>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-500 flex items-center">
                <Plus className="h-5 w-5 mr-2" />
                Add Subject
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-white rounded-lg shadow-xl p-6">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle className="text-xl font-semibold">Add New Subject</DialogTitle>
                  <DialogDescription className="text-sm text-gray-600">
                    Create a new subject to organize your study materials.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right text-gray-700 font-medium">
                      Name
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="col-span-3 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right text-gray-700 font-medium">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="col-span-3 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-start gap-4">
                    <Label className="text-right text-gray-700 font-medium pt-2">
                      Color
                    </Label>
                    <RadioGroup
                      value={formData.colorClass}
                      onValueChange={(value) => setFormData({ ...formData, colorClass: value })}
                      className="col-span-3 flex flex-wrap gap-4"
                    >
                      {colorOptions.map((option) => (
                        <div key={option.value} className="flex items-center space-x-2">
                          <RadioGroupItem 
                            value={option.value} 
                            id={option.value}
                            className={`w-6 h-6 rounded-full border-2 ${option.value} focus:outline-none`} 
                          />
                          <Label htmlFor={option.value} className="cursor-pointer text-gray-700">
                            {option.label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500">
                    Add Subject
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {subjects.length > 0 ? (
            subjects.map((subject) => (
              <div key={subject.id} className="transition-all duration-300 ease-in-out transform hover:scale-105">
                <SubjectCard
                  key={subject.id}
                  id={subject.id}
                  name={subject.name}
                  description={subject.description}
                  colorClass={subject.colorClass}
                  totalStudyTime={subject.totalStudyTime}
                />
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
              <h3 className="text-lg font-medium text-gray-600 mb-2">No subjects added yet</h3>
              <p className="text-gray-500 mb-4">Create your first subject to start studying.</p>
              <Button 
                onClick={() => setIsDialogOpen(true)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add Subject
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Subjects;