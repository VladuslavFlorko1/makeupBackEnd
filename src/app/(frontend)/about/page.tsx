import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getPayloadClient } from '@/lib/payload'
import type { Media } from '@/payload-types'

const getAbout = async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'about-page', depth: 1 })
}

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAbout()
  return { title: about.title || 'Про нас' }
}

export default async function AboutPage() {
  const about = await getAbout()
  const image = about.image && typeof about.image === 'object' ? (about.image as Media) : null


  const hasContent = Boolean(about.content?.root?.children?.length)

  return (
    <div className="container section about">
      <h1 className="page-title about__title">{about.title || 'Про нас'}</h1>

      {image?.url && (
        <div className="about__img">
          <img src={image.url} alt={image.alt || about.title || 'Про нас'} />
        </div>
      )}

      {hasContent && about.content ? (
        <div className="about__content">
          <RichText data={about.content} />
        </div>
      ) : (
        <p className="empty">Інформація скоро з’явиться.</p>
      )}
    </div>
  )
}
