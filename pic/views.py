
from django.shortcuts import render, redirect, get_object_or_404

from .models import ImageScan
from .forms import ImageScanForm
from .detector import detect_image


def home(request):
    return render(request, 'home.html')


def about(request):
    return render(request, 'about.html')


def contact(request):
    return render(request, 'contact.html')


def dashboard(request):

    scans = ImageScan.objects.all().order_by('-uploaded_at')

    context = {
        'total_scans': scans.count(),
        'ai_images': scans.filter(result='ai').count(),
        'real_images': scans.filter(result='real').count(),
        'pending_scans': scans.filter(status='pending').count(),
        'scans': scans,
    }

    return render(request, 'dashboard.html', context)


def login(request):
    return render(request, 'login.html')


def logout(request):
    return render(request, 'logout.html')


def scans(request):

    if request.method == 'POST':

        form = ImageScanForm(request.POST, request.FILES)

        if form.is_valid():

            scan = form.save()

            prediction = detect_image(scan.image.path)

            scan.status = prediction['status']
            scan.result = prediction['result']
            scan.confidence = prediction['confidence']

            scan.save()

            return redirect('scan_result', scan_id=scan.id)

    else:
        form = ImageScanForm()

    return render(request, 'scan.html', {'form': form})


def scan_result(request, scan_id):

    scan = get_object_or_404(ImageScan, id=scan_id)

    return render(request, 'result.html', {'scan': scan})
