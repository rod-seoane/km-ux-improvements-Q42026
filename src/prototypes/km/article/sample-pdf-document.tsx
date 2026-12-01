import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer';
// PDF layout uses document points rather than browser CSS.
const documentStyles = StyleSheet.create({ paragraph: { margin: 24, fontSize: 12 } });
export async function buildSamplePdf(content: string, name: string) {
  const groups = content.split('\n\n');
  const half = Math.ceil(groups.length / 2);
  return pdf(
    <Document title={name}>
      {[groups.slice(0, half), groups.slice(half)].map((group, index) => (
        <Page key={index} size='A4'>
          <View>
            {group.map((paragraph, i) => (
              <Text key={i} style={documentStyles.paragraph}>
                {paragraph}
              </Text>
            ))}
          </View>
        </Page>
      ))}
    </Document>
  ).toBlob();
}
