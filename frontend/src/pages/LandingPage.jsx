import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Cpu, DollarSign, Brain, BarChart3 } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';

const LandingPage = () => {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="py-12 md:py-24 space-y-24">
      {/* Hero Section */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="text-center max-w-4xl mx-auto space-y-6"
      >
        <motion.div variants={itemVariants} className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-blue-500/20 bg-blue-500/5 text-xs text-blue-400 font-semibold mb-2">
          <span>Introducing WasteLens Decision Engine v1.0</span>
        </motion.div>
        
        <motion.h1 
          variants={itemVariants} 
          className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-tight"
        >
          Make Invisible <br />
          <span className="bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-600 bg-clip-text text-transparent">
            Digital Waste
          </span> Visible.
        </motion.h1>
        
        <motion.p 
          variants={itemVariants} 
          className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed"
        >
          WasteLens AI helps organizations identify, prioritize, and explain hidden digital waste using intelligent multi-factor utilization analysis. Stop leakages and optimize cloud spending.
        </motion.p>
        
        <motion.div 
          variants={itemVariants} 
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6"
        >
          <Button 
            variant="accent" 
            onClick={() => navigate('/upload')}
            icon={<ArrowRight className="h-4 w-4" />}
          >
            Start Analysis
          </Button>
          <Button 
            variant="outline" 
            onClick={() => {
              const element = document.getElementById("features");
              element?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            Learn More
          </Button>
        </motion.div>
      </motion.div>

      {/* Feature Cards Section */}
      <section id="features" className="space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-bold text-white">Startup-speed analysis, Enterprise-grade intelligence</h2>
          <p className="text-gray-400">WasteLens WDE assesses and optimizes your digital estate across multiple telemetry signals.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Card delay={0.1}>
            <div className="p-3 bg-blue-600/10 border border-blue-500/20 rounded-lg w-fit text-blue-400 mb-4">
              <Cpu className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Detect Waste</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Analyzes CPU, memory, storage, and network usage. Flags resources that have been idle, oversized, or abandoned.
            </p>
          </Card>

          <Card delay={0.25}>
            <div className="p-3 bg-cyan-600/10 border border-cyan-500/20 rounded-lg w-fit text-cyan-400 mb-4">
              <DollarSign className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Prioritize Resources</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Calculates priority score based on cost leakage and waste severity, letting you focus on the highest impact savings first.
            </p>
          </Card>

          <Card delay={0.4}>
            <div className="p-3 bg-purple-600/10 border border-purple-500/20 rounded-lg w-fit text-purple-400 mb-4">
              <Brain className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">AI Recommendations</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Generates deep multi-factor enterprise-style advisory texts explaining exactly *why* a resource is flagged and how to resolve it.
            </p>
          </Card>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-bold text-white">How WasteLens Works</h2>
          <p className="text-gray-400">Our seamless analysis pipeline transforms infrastructure metrics into raw, executable intelligence.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connector Line (visible on desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-4 right-4 h-0.5 bg-gradient-to-r from-blue-500/40 via-cyan-400/40 to-blue-500/40 -translate-y-1/2 z-0" />

          {[
            { step: '1', title: 'Upload', desc: 'Drag and drop your infrastructure CSV configuration containing usage telemetry.' },
            { step: '2', title: 'Analyze', desc: 'WasteLens Decision Engine executes multi-factor validation and optimization scoring.' },
            { step: '3', title: 'Dashboard', desc: 'Explore charts, savings projections, and prioritized list of waste candidates.' },
            { step: '4', title: 'Report', desc: 'Download a clean, executive-ready PDF detailing recommendations and findings.' }
          ].map((item, idx) => (
            <div key={idx} className="glass-card rounded-xl p-6 relative z-10 text-center space-y-4">
              <div className="mx-auto w-10 h-10 rounded-full bg-slate-900 border border-gray-800 flex items-center justify-center font-bold text-accent-cyan shadow-premium">
                {item.step}
              </div>
              <h3 className="text-lg font-bold text-white">{item.title}</h3>
              <p className="text-gray-400 text-xs leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action banner */}
      <section className="p-8 md:p-12 rounded-2xl bg-gradient-to-r from-blue-900/30 to-cyan-900/30 border border-blue-500/10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">Ready to reclaim your budget?</h2>
          <p className="text-gray-400 text-sm mt-1">Upload infrastructure CSV file and get a prioritized savings plan in seconds.</p>
        </div>
        <Button variant="accent" onClick={() => navigate('/upload')} className="w-full md:w-auto">
          Start Analysis Now
        </Button>
      </section>
    </div>
  );
};

export default LandingPage;
