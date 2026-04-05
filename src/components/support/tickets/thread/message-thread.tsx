"use client";

import { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { FileText, Lock, Paperclip, Send, X } from "lucide-react";

import { Message } from "@/lib/types/ticket";
import { downloadTextFile } from "@/lib/file-download";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface MessageThreadProps {
    messages: Message[];
    onSendMessage: (message: string, isInternal: boolean, attachments?: string[]) => void;
}

export function MessageThread({ messages, onSendMessage }: MessageThreadProps) {
    const [content, setContent] = useState("");
    const [attachments, setAttachments] = useState<string[]>([]);
    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSubmit = (internal: boolean) => {
        if (!content.trim() && attachments.length === 0) {
            return;
        }

        onSendMessage(content, internal, attachments);
        setContent("");
        setAttachments([]);
    };

    const handleAddAttachments = (files: FileList | null) => {
        if (!files) {
            return;
        }

        setAttachments((previous) => [
            ...previous,
            ...Array.from(files).map((file) => file.name),
        ]);
    };

    return (
        <div className="flex flex-col h-full bg-card border rounded-lg overflow-hidden shadow-sm">
            <div className="p-4 border-b bg-muted/20">
                <h3 className="font-semibold">Conversation Thread</h3>
                <p className="text-sm text-muted-foreground">
                    Responses are visible to the tenant unless marked Internal.
                </p>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 bg-zinc-50/50 dark:bg-black/20">
                {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center italic text-muted-foreground text-sm">
                        No messages have been recorded yet.
                    </div>
                ) : (
                    messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex flex-col max-w-[85%] ${
                                message.isInternal ? "ml-auto" : "mr-auto"
                            } ${message.senderRole === "SYSTEM" ? "mx-auto max-w-[95%] items-center" : ""}`}
                        >
                            {message.senderRole === "SYSTEM" ? (
                                <div className="text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full flex items-center gap-2 my-2 shadow-sm border">
                                    <span className="font-semibold tracking-wider">SYSTEM LOG:</span>
                                    {message.message}
                                    <span className="opacity-50 ml-2">
                                        {format(new Date(message.timestamp), "MMM d, h:mm a")}
                                    </span>
                                </div>
                            ) : (
                                <>
                                    <div className={`flex items-baseline gap-2 mb-1 ${message.isInternal ? "justify-end" : ""}`}>
                                        <span className="text-sm font-semibold">{message.sender}</span>
                                        <span className="text-[10px] text-muted-foreground font-mono">
                                            {format(new Date(message.timestamp), "MMM d, h:mm a")}
                                        </span>
                                        {message.senderRole === "ADMIN" && (
                                            <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-sm ml-1">
                                                Staff
                                            </span>
                                        )}
                                    </div>

                                    <div
                                        className={`p-3 rounded-xl text-sm leading-relaxed border shadow-sm ${
                                            message.isInternal
                                                ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 rounded-tr-sm"
                                                : message.senderRole === "USER"
                                                    ? "bg-background rounded-tl-sm"
                                                    : "bg-blue-50 dark:bg-blue-950/30 border-blue-100 dark:border-blue-900 rounded-tl-sm"
                                        }`}
                                    >
                                        {message.isInternal && (
                                            <div className="text-[10px] font-bold text-amber-600 dark:text-amber-500 mb-1.5 flex items-center gap-1 uppercase tracking-wider">
                                                <Lock className="h-3 w-3" /> Internal Note
                                            </div>
                                        )}
                                        <div className="whitespace-pre-wrap">{message.message}</div>

                                        {message.attachments && message.attachments.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/5 space-y-2">
                                                {message.attachments.map((attachment, index) => (
                                                    <button
                                                        key={`${attachment}-${index}`}
                                                        onClick={() =>
                                                            downloadTextFile(
                                                                attachment,
                                                                `Mock attachment generated for ${attachment}`
                                                            )
                                                        }
                                                        className="flex items-center gap-2 text-xs bg-background/50 border rounded p-1.5 w-max hover:bg-background"
                                                    >
                                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                                        <span className="font-medium">{attachment}</span>
                                                    </button>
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

            <div className="p-4 bg-background border-t">
                <Textarea
                    placeholder="Type your reply here..."
                    className="min-h-[100px] resize-none mb-3 focus-visible:ring-1"
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                />

                {attachments.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-2">
                        {attachments.map((attachment) => (
                            <div key={attachment} className="flex items-center gap-2 rounded-full border bg-muted/20 px-3 py-1 text-xs">
                                <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                                <span>{attachment}</span>
                                <button
                                    onClick={() => setAttachments((previous) => previous.filter((item) => item !== attachment))}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(event) => handleAddAttachments(event.target.files)}
                />

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-9 w-9 text-muted-foreground"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Paperclip className="h-4 w-4" />
                        </Button>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            className="bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-800 border-amber-200"
                            onClick={() => handleSubmit(true)}
                        >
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
