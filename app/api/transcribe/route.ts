import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get('audio_file');

    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    const whisperUrl = process.env.WHISPER_URL || 'http://localhost:9000';
    
    // Forward the formData to the Whisper ASR webservice
    // The whisper container natively supports auto language detection
    const res = await fetch(`${whisperUrl}/asr?task=transcribe&output=json`, {
      method: 'POST',
      body: formData,
      // Note: do not set Content-Type header, fetch will automatically 
      // set it to multipart/form-data with the correct boundary
    });

    if (!res.ok) {
      const text = await res.text();
      console.error('Whisper API Error:', res.status, text);
      return NextResponse.json({ error: `Whisper API error: ${res.status}` }, { status: res.status });
    }

    const data = await res.json();
    
    // The response has a 'text' property
    return NextResponse.json({ text: data.text });
    
  } catch (error: any) {
    console.error('Transcription error:', error);
    return NextResponse.json({ error: error.message || 'Failed to transcribe' }, { status: 500 });
  }
}
