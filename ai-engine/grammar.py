from textblob import TextBlob

def grammar_check(text):

    blob = TextBlob(text)

    corrected = str(blob.correct())

    if corrected == text:
        return "Good grammar"

    return "Some grammatical improvements suggested"
