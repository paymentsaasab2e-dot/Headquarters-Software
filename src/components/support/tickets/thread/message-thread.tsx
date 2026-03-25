"use client";

import { useState, useRef, useEffect } from "react";
import { Message } from "@/lib/types/ticket";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Lock, FileText, Paperclip } from "lucide-react";

interface MessageThreadProps {
  messages: Message[];
  onSendMessage: (msg: string, isInternal: boolean) => void;
}

export function MessageThread({ messages, onSendMessage }: MessageThreadProps) {
  const [content, setContent] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (internal: boolean) => {
    if (!content.trim()) return;
    onSendMessage(content, internal);
    setContent("");
  };

  return (
    <div className="flex flex-col h-full bg-card border rounded-lg overflow-hidden shadow-sm">
      <div className="p-4 border-b bg-muted/20">
        <h3 className="font-semibold">Conversation Thread</h3>
        <p className="text-sm text-muted-foreground">Responses are visible to the tenant unless marked Internal.</p>
      </div>
      
      {/* Scrollable Message Area */}
      <div 
         ref={scrollRef}
         className="flex-1 overflow-y-auto p-4 space-y-6 bg-zinc-50/50 dark:bg-black/20"
      >
        {messages.length === 0 ? (
           <div className="h-full flex items-center justify-center italic text-muted-foreground text-sm">
              No messages have been recorded yet.
           </div>
        ) : (
            messages.map((msg) => (
            <div 
                key={msg.id} 
                className={`flex flex-col max-w-[85%] ${msg.isInternal ? "ml-auto" : (msg.senderRole === "USER" ? "mr-auto" : "mr-auto")} ${msg.senderRole === "SYSTEM" ? "mx-auto max-w-[95%] items-center" : ""}`}
            >
                {/* SYSTEM MESSAGES */}
                {msg.senderRole === "SYSTEM" ? (
                    <div className="text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full flex items-center gap-2 my-2 shadow-sm border">
                        <span className="font-semibold tracking-wider">SYSTEM LOG:</span>
                        {msg.message}
                        <span className="opacity-50 ml-2">{format(new Date(msg.timestamp), "MMM d, h:mm a")}</span>
                    </div>
                ) : (
                    <>
                        <div className={`flex items-baseline gap-2 mb-1 ${msg.isInternal ? "justify-end" : ""}`}>
                            <span className="text-sm font-semibold">{msg.sender}</span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                                {format(new Date(msg.timestamp), "MMM d, h:mm a")}
                            </span>
                            {msg.senderRole === "ADMIN" && <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-sm ml-1">Staff</span>}
                        </div>
                        
                        <div className={`
                            p-3 rounded-xl text-sm leading-relaxed border shadow-sm
                            ${msg.isInternal ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 rounded-tr-sm' 
                            : msg.senderRole === "USER" ? 'bg-background rounded-tl-sm' : 'bg-blue-50 dark:bg-blue-950/30 border-blue-100 dark:border-blue-900 rounded-tl-sm'}
                        `}>
                            {msg.isInternal && (
                                <div className="text-[10px] font-bold text-amber-600 dark:text-amber-500 mb-1.5 flex items-center gap-1 uppercase tracking-wider">
                                    <Lock className="h-3 w-3" /> Internal Note
                                </div>
                            )}
                            <div className="whitespace-pre-wrap">{msg.message}</div>
                            
                            {/* Attachments rendering */}
                            {msg.attachments && msg.attachments.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/5 space-y-2">
                                    {msg.attachments.map((att, i) => (
                                        <div key={i} className="flex items-center gap-2 text-xs bg-background/50 border rounded p-1.5 w-max">
                                            <FileText className="h-4 w-4 text-muted-foreground" />
                                            <span className="font-medium">{att}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
            ))
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background border-t">
        <Textarea 
           placeholder="Type your reply here..." 
           className="min-h-[100px] resize-none mb-3 focus-visible:ring-1"
           value={content}
           onChange={(e) => setContent(e.target.value)}
        />
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="h-9 w-9 text-muted-foreground">
                    <Paperclip className="h-4 w-4" />
                </Button>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline" className="bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-800 border-amber-200" onClick={() => handleSubmit(true)}>
                    <Lock className="h-4 w-4 mr-2" /> Add Internal Note
                </Button>
                <Button onClick={() => handleSubmit(false)}>
                    <Send className="h-4 w-4 mr-2" /> Send Public Reply
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
}
