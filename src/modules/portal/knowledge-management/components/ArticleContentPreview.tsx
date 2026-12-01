import React, { useEffect, useState } from 'react';
import MDEditor from '@uiw/react-md-editor';
import { Button } from '@@/ui/primitives/button';

import { DownloadIcon, InfoIcon } from '@phosphor-icons/react';
interface ArticleContentPreviewProps {
  presignedUrl?: string;
  localFile?: File;
  localContent?: string;
  contentType: string;
}

const ArticleContentPreview = ({ presignedUrl, localFile, localContent, contentType }: ArticleContentPreviewProps) => {
  const [fetchedContent, setFetchedContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localBlobUrl, setLocalBlobUrl] = useState<string | null>(null);

  const handleDownload = () => {
    if (presignedUrl) {
      window.open(presignedUrl, '_blank');
    } else if (localFile) {
      const url = URL.createObjectURL(localFile);
      window.open(url, '_blank');
      URL.revokeObjectURL(url);
    }
  };

  const isPDF = contentType === 'application/pdf';
  const isTextBased = contentType.startsWith('text/');

  // Create blob URL for local PDF files
  useEffect(() => {
    if (isPDF && localFile) {
      const url = URL.createObjectURL(localFile);
      setLocalBlobUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [isPDF, localFile]);

  // Use local content if provided (for text-based files)
  useEffect(() => {
    if (localContent !== undefined) {
      setFetchedContent(localContent);
    }
  }, [localContent]);

  // Fetch content from presignedUrl for text-based files
  useEffect(() => {
    if (isTextBased && presignedUrl && localContent === undefined) {
      setIsLoading(true);
      setError(null);
      fetch(presignedUrl)
        .then((response) => {
          if (!response.ok) throw new Error('Failed to fetch content');
          return response.text();
        })
        .then((text) => {
          setFetchedContent(text);
          setIsLoading(false);
        })
        .catch((error) => {
          console.error('Error fetching content:', error);
          setError('Failed to load article content. Please try again or download the file.');
          setIsLoading(false);
        });
    }
  }, [isTextBased, presignedUrl, localContent]);

  // Error state
  if (error) {
    return (
      <div className='flex items-center justify-center h-full' role='alert'>
        <div className='bg-neutral-100 rounded-lg p-8 max-w-md'>
          <div className='flex items-start gap-3'>
            <InfoIcon className='h-5 w-5 text-red-500 flex-shrink-0 mt-0.5' aria-hidden='true' />
            <div>
              <p className='text-body-primary font-medium mb-2'>Error loading content</p>
              <p className='text-sm text-body-primary'>{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className='flex items-center justify-center h-full' role='status'>
        <div
          className='animate-spin rounded-full h-12 w-12 border-b-2 border-border-active-primary'
          aria-hidden='true'
        />
        <span className='sr-only'>Loading content...</span>
      </div>
    );
  }

  // Render text-based content (including plain text) as markdown
  if (isTextBased && fetchedContent) {
    return (
      <div className='w-full flex justify-center'>
        <div
          className='bg-neutral-100 rounded-lg px-10 py-8 max-w-[800px] w-full prose prose-sm max-w-none overflow-auto max-h-[600px]'
          data-color-mode='light'
        >
          <MDEditor.Markdown source={fetchedContent} />
        </div>
      </div>
    );
  }

  // PDF preview using embed
  if (isPDF) {
    const pdfUrl = localBlobUrl || presignedUrl;
    if (!pdfUrl) {
      return (
        <div className='flex items-center justify-center h-full text-neutral-400'>
          <p>No PDF content available</p>
        </div>
      );
    }
    return (
      <div className='w-full h-full flex items-center justify-center bg-gray-50 rounded-lg'>
        <embed
          src={`${pdfUrl}#toolbar=1&navpanes=0&scrollbar=1`}
          type='application/pdf'
          title='PDF article preview'
          className='w-full h-full border-0 rounded-lg'
          style={{ minHeight: '600px' }}
        />
      </div>
    );
  }

  // Other document types - show message with download button
  if (presignedUrl || localFile) {
    return (
      <div className='flex items-center justify-center h-full'>
        <div className='bg-neutral-100 rounded-lg p-8 max-w-md'>
          <div className='flex flex-col gap-4'>
            <div className='flex items-start gap-3'>
              <InfoIcon className='h-5 w-5 text-action-primary flex-shrink-0 mt-0.5' aria-hidden='true' />
              <div>
                <p className='text-body-primary font-medium mb-2'>Preview not available for this file type.</p>
                <p className='text-sm text-body-primary'>Click the Download button below to view this file.</p>
              </div>
            </div>
            <Button onClick={handleDownload} fullWidth>
              <DownloadIcon className='w-4 h-4 mr-2' />
              Download
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // No content available
  return (
    <div className='flex items-center justify-center h-full text-neutral-400'>
      <p>No content available for this article</p>
    </div>
  );
};

export default ArticleContentPreview;
