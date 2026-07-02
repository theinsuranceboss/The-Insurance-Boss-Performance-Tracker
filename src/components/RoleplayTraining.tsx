import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TRAINING_DATA } from "@/lib/training-data";
import { Mic, MicOff, Volume2, VolumeX, Send, RefreshCw, MessageSquare, PlayCircle, X, Download, FileText } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { toast } from "sonner";

interface Message {
  role: 'customer' | 'agent';
  text: string;
}

interface Scenario {
  id: string;
  title: string;
  desc: string;
  scripts: { title: string; script: string }[];
}

export function RoleplayTraining() {
  const documents = useAppStore(state => state.trainingDocuments) || [];
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(true);
  const [inputText, setInputText] = useState("");
  const [recognition, setRecognition] = useState<any>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize Speech Recognition & Voices
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.continuous = false;
      recog.interimResults = false;
      recog.lang = 'en-US';

      recog.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(prev => prev ? `${prev} ${transcript}` : transcript);
        setIsListening(false);
      };

      recog.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error !== 'no-speech') {
          toast.error(`Voice Error: ${event.error}`);
        }
      };

      setRecognition(recog);
    }

    const updateVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      // Filter for US English voices
      const usVoices = availableVoices.filter(v => v.lang.startsWith('en-US'));
      
      // Categorize
      const males = usVoices.filter(v => v.name.toLowerCase().includes('david') || v.name.toLowerCase().includes('guy') || v.name.toLowerCase().includes('male'));
      const females = usVoices.filter(v => v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('female'));
      
      // Pick 2 of each
      const selectedSet = [...males.slice(0, 2), ...females.slice(0, 2)];
      
      // Final selection (limit to 4)
      const finalVoices = selectedSet.length >= 1 ? selectedSet : usVoices.slice(0, 4);
      
      setVoices(finalVoices);
      if (finalVoices.length > 0) {
        setSelectedVoice(finalVoices[0].name);
      }
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const speak = (text: string) => {
    if (!isSpeaking) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find(v => v.name === selectedVoice);
    if (voice) utterance.voice = voice;
    utterance.rate = 1.0;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  const startScenario = (scenario: Scenario) => {
    setActiveScenario(scenario);
    const initialMsg: Message = {
      role: 'customer',
      text: `Hi! I'm interested in talking about ${scenario.title.split('. ')[1]}. How does it actually work?`
    };
    setMessages([initialMsg]);
    speak(initialMsg.text);
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;
    
    const agentMsg: Message = { role: 'agent', text };
    setMessages(prev => [...prev, agentMsg]);
    setInputText("");

    // Simulate customer response
    setTimeout(() => {
      generateCustomerResponse(text);
    }, 1200);
  };

  const generateCustomerResponse = (agentText: string) => {
    if (!activeScenario) return;

    const lowerText = agentText.toLowerCase();
    
    // Check for "Stop" or "End"
    if (lowerText.includes("goodbye") || lowerText.includes("have a good day")) {
      const resp = "Thanks for your help! I'll think about it. Goodbye!";
      setMessages(prev => [...prev, { role: 'customer', text: resp }]);
      speak(resp);
      return;
    }

    // Modernized logic for better flow
    const cannedResponses = [
      "That makes sense. Can you explain that in more detail?",
      "I see. How does that compare to what I have now?",
      "Interesting... are there any other options for that?",
      "Okay, I'm following you. What happens next?",
      "That sounds complicated. Is it easy to set up?",
      "I haven't heard it explained that way before, go on.",
      "Got it. And what about the coverage limits?"
    ];

    let responseText = "";

    // Specific Triggers
    if (lowerText.includes("price") || lowerText.includes("cost") || lowerText.includes("premium") || lowerText.includes("paying")) {
      responseText = "I hear you, but the price still feels a bit high for my budget. Is there any way to get that down?";
    } else if (lowerText.includes("spouse") || lowerText.includes("husband") || lowerText.includes("wife") || lowerText.includes("partner")) {
      responseText = "I really need to run this by my spouse before I commit to anything. Can you send me something I can show them?";
    } else if (lowerText.includes("email") || lowerText.includes("send it")) {
      responseText = "If you could just email me the quote, I'll review it tonight and let you know what we decide.";
    } else if (lowerText.includes("trust") || lowerText.includes("dwyer") || lowerText.includes("who are you")) {
      responseText = "I've been with my current company for a long time. Why should I switch to Dwyer Insurance Group?";
    } else if (lowerText.includes("umbrella") || lowerText.includes("million")) {
      responseText = "An umbrella policy sounds like a lot of extra coverage. Do I really need that much protection?";
    } else if (lowerText.includes("bundle") || lowerText.includes("home and auto")) {
      responseText = "I've heard about bundling, but I wasn't sure if it actually saved that much. How much of a discount are we talking about?";
    } else {
      // General flow: loop through canned responses or use script context
      const turnCount = Math.floor(messages.length / 2);
      const scriptIndex = turnCount % activeScenario.scripts.length;
      const relevantScript = activeScenario.scripts[scriptIndex];
      
      if (turnCount % 3 === 0) {
        responseText = `Wait, you mentioned ${relevantScript.title.toLowerCase()}—could you elaborate on that part?`;
      } else {
        responseText = cannedResponses[turnCount % cannedResponses.length];
      }
    }

    const customerMsg: Message = { role: 'customer', text: responseText };
    setMessages(prev => [...prev, customerMsg]);
    speak(responseText);
  };

  const toggleListening = () => {
    if (isListening) {
      recognition?.stop();
      setIsListening(false);
    } else {
      recognition?.start();
      setIsListening(true);
    }
  };

  const resetRoleplay = () => {
    if (activeScenario) startScenario(activeScenario);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-200px)] min-h-[600px]">
      {/* Sidebar: Scenarios */}
      <Card className="lg:col-span-1 border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <CardHeader className="bg-slate-50 border-b border-slate-200 py-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-indigo-600" />
            Pick a Scenario
          </CardTitle>
          <CardDescription>Practice your scripts</CardDescription>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-auto">
          <Accordion type="single" collapsible defaultValue="scenarios">
            <AccordionItem value="scenarios" className="border-b-0">
              <AccordionTrigger className="px-4 py-3 bg-slate-50 hover:bg-slate-100 font-semibold text-sm">
                Roleplay Scenarios
              </AccordionTrigger>
              <AccordionContent className="p-0 border-t border-slate-100">
                <div className="flex flex-col">
                  {TRAINING_DATA.filter(m => m.content.length > 0).map((module) => (
                    <button
                      key={module.id}
                      onClick={() => startScenario({
                        id: module.id,
                        title: module.title,
                        desc: module.desc,
                        scripts: module.content
                      })}
                      className={`text-left px-4 py-3 border-b border-slate-100 transition-colors hover:bg-indigo-50/50 group
                        ${activeScenario?.id === module.id ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : ''}`}
                    >
                      <div className={`font-semibold text-sm group-hover:text-indigo-700 ${activeScenario?.id === module.id ? 'text-indigo-700' : 'text-slate-700'}`}>
                        {module.title}
                      </div>
                      <div className="text-xs text-slate-500 line-clamp-1 mt-0.5">{module.desc}</div>
                    </button>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="documents" className="border-b-0 border-t border-slate-200">
              <AccordionTrigger className="px-4 py-3 bg-slate-50 hover:bg-slate-100 font-semibold text-sm">
                Training Data ({documents.length})
              </AccordionTrigger>
              <AccordionContent className="p-0 border-t border-slate-100">
                <div className="flex flex-col p-2 space-y-1">
                  {documents.length === 0 && (
                    <div className="text-xs text-slate-500 text-center py-4">No documents available</div>
                  )}
                  {documents.map(doc => (
                     <div key={doc.id} className="flex flex-col p-2 hover:bg-slate-50 rounded-md border border-transparent hover:border-slate-100">
                       <div className="flex items-center justify-between gap-2">
                         <span className="text-xs font-semibold truncate flex-1 flex items-center gap-2">
                           <FileText className="w-3 h-3 text-indigo-500" />
                           {doc.name}
                         </span>
                         <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => toast.info(`Downloading ${doc.name}`)}>
                           <Download className="w-3 h-3"/>
                         </Button>
                       </div>
                       <div className="flex mt-1">
                         <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 rounded">{doc.type.toUpperCase()}</span>
                       </div>
                     </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>

      {/* Main: Chat Area */}
      <Card className="lg:col-span-3 border-slate-200 shadow-xl flex flex-col overflow-hidden bg-slate-50">
        {!activeScenario ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-4">
            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
              <MessageSquare className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Ready to Roleplay?</h2>
            <p className="text-slate-500 max-w-md">
              Select a scenario from the left to start a conversation with a virtual customer. 
              Use your voice or type to practice the RPOA Success Guide scripts.
            </p>
          </div>
        ) : (
          <>
            <div className="bg-white border-b border-slate-200 p-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800">{activeScenario.title}</h3>
                <p className="text-xs text-indigo-600 font-medium">{activeScenario.desc}</p>
              </div>
              <div className="flex items-center gap-2">
                <select 
                  value={selectedVoice} 
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="text-[10px] bg-slate-50 border border-slate-200 rounded px-2 py-1 outline-none max-w-[120px]"
                >
                  {voices.map(v => (
                    <option key={v.name} value={v.name}>{v.name.replace('Google', '').replace('Microsoft', '').trim()}</option>
                  ))}
                </select>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setIsSpeaking(!isSpeaking)}
                  className={isSpeaking ? "text-indigo-600" : "text-slate-400"}
                >
                  {isSpeaking ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </Button>
                <Button variant="outline" size="sm" onClick={resetRoleplay} className="gap-2">
                  <RefreshCw className="w-3 h-3" /> Reset
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setActiveScenario(null)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
              <div className="space-y-4 max-w-4xl mx-auto">
                {messages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`flex ${msg.role === 'customer' ? 'justify-start' : 'justify-end'}`}
                  >
                    <div className={`
                      max-w-[80%] rounded-2xl p-4 shadow-sm animate-in fade-in slide-in-from-bottom-2
                      ${msg.role === 'customer' 
                        ? 'bg-white text-slate-800 rounded-tl-none border border-slate-100' 
                        : 'bg-indigo-600 text-white rounded-tr-none'}
                    `}>
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-200">
              <div className="max-w-4xl mx-auto space-y-4">
                {/* Script Hints */}
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {activeScenario.scripts.map((item, idx) => (
                    <button 
                      key={idx}
                      onClick={() => handleSendMessage(item.script)}
                      className="whitespace-nowrap bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border border-indigo-100 hover:bg-indigo-100 transition-colors"
                    >
                      {item.title}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleListening}
                    className={`
                      w-12 h-12 rounded-full flex items-center justify-center transition-all
                      ${isListening 
                        ? 'bg-red-500 text-white ring-4 ring-red-100 scale-110' 
                        : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200'}
                    `}
                    title="Toggle Voice Input"
                  >
                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(inputText)}
                      placeholder={isListening ? "Listening..." : "Type your response or use voice..."}
                      className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all pr-12"
                    />
                    <button 
                      onClick={() => handleSendMessage(inputText)}
                      disabled={!inputText.trim()}
                      className="absolute right-2 top-2 p-1.5 text-indigo-600 disabled:text-slate-300"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-slate-400 font-medium">
                    PRO TIP: Try to speak the scripts naturally to build muscle memory.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
